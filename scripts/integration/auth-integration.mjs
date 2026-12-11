#!/usr/bin/env node
// Cross-starter auth integration (Phase 4, docs/process/cross-starter-integration.md).
// Starts the NestJS starter with Docker Compose under its own project name, then runs the
// Next.js and React Native live suites against it, sharing accounts in both directions.
// Usage: node scripts/integration/auth-integration.mjs [--workspace <dir>] [--keep]
// Requires Docker, Node.js 26 and `npm ci` in the three starters. Uses Node.js built-ins only.
import { execFileSync, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2);
const workspace = path.resolve(
  args.includes('--workspace') ? args[args.indexOf('--workspace') + 1] : '..',
);
const keep = args.includes('--keep');
const repo = (name) => path.join(workspace, name);
const project = 'tamson-integration';
const apiPort = process.env.INTEGRATION_API_PORT ?? '3300';
const ttlSeconds = process.env.INTEGRATION_ACCESS_TOKEN_TTL_SECONDS ?? '60';
const trustProxy = process.env.INTEGRATION_TRUST_PROXY ?? 'uniquelocal';
const apiUrl = `http://127.0.0.1:${apiPort}`;

const scratch = mkdtempSync(path.join(tmpdir(), 'tamson-integration-'));
const envFile = path.join(scratch, 'compose.env');
const overrideFile = path.join(scratch, 'compose.override.yaml');
// Generated for this run only and deleted afterwards; never printed.
writeFileSync(
  envFile,
  [
    `POSTGRES_PASSWORD=${randomBytes(24).toString('hex')}`,
    `JWT_ACCESS_SECRET=${randomBytes(32).toString('base64url')}`,
    'COMPOSE_PROFILES=redis',
    `API_PORT=${apiPort}`,
    'POSTGRES_PORT=55440',
    'REDIS_PORT=56390',
    '',
  ].join('\n'),
  { mode: 0o600 },
);
writeFileSync(
  overrideFile,
  `services:\n  api:\n    environment:\n      ACCESS_TOKEN_TTL_SECONDS: '${ttlSeconds}'\n      TRUST_PROXY: '${trustProxy}'\n`,
);

const compose = [
  'compose',
  '--project-name',
  project,
  '--env-file',
  envFile,
  '-f',
  path.join(repo('nestjs-starter'), 'compose.yaml'),
  '-f',
  overrideFile,
];
const composeCommand = (...rest) => ['docker', ...compose, ...rest];
const shellQuote = (part) => `'${part.replaceAll("'", "'\\''")}'`;

function step(title) {
  console.log(`\n[integration] ${title}`);
}

function run(command, commandArgs, options = {}) {
  const result = spawnSync(command, commandArgs, {
    stdio: 'inherit',
    ...options,
  });
  return result.status === 0;
}

const suffix = `${Date.now().toString(36)}-${randomBytes(3).toString('hex')}`;
const accounts = {
  LIVE_SHARED_EMAIL: `web-${suffix}@example.com`,
  LIVE_SHARED_PASSWORD: `web shared ${randomBytes(6).toString('hex')}`,
  LIVE_SHARED_DISPLAY_NAME: 'Web Registered',
  LIVE_MOBILE_EMAIL: `mobile-${suffix}@example.com`,
  LIVE_MOBILE_PASSWORD: `mobile shared ${randomBytes(6).toString('hex')}`,
};
const liveEnv = {
  ...process.env,
  ...accounts,
  LIVE_API_URL: apiUrl,
  AUTH_LIVE_API_URL: apiUrl,
  LIVE_ACCESS_TOKEN_TTL_SECONDS: ttlSeconds,
  LIVE_API_STOP_COMMAND: JSON.stringify(composeCommand('stop', 'api')),
  LIVE_API_START_COMMAND: JSON.stringify(
    composeCommand('up', '--detach', '--wait', 'api'),
  ),
};

const results = [];
try {
  step(
    `NestJS: docker compose up (${project}, ${apiUrl}, access tokens ${ttlSeconds} s)`,
  );
  execFileSync('docker', [...compose, 'up', '--detach', '--build', '--wait'], {
    stdio: 'inherit',
  });

  step('Next.js: build');
  if (!run('npm', ['run', 'build'], { cwd: repo('nextjs-starter') }))
    throw new Error('Next.js build failed');

  step('Next.js: live journeys (registers the shared account)');
  results.push([
    'Next.js live journeys',
    run(
      'npm',
      ['run', 'test:e2e:live', '--', '--grep-invert', '@after-mobile'],
      {
        cwd: repo('nextjs-starter'),
        env: liveEnv,
      },
    ),
  ]);

  step(
    'React Native: live auth client (signs in with the web account, registers mobile)',
  );
  results.push([
    'React Native live client',
    run('npm', ['run', 'test:live'], {
      cwd: repo('react-native-starter'),
      env: liveEnv,
    }),
  ]);

  step('Next.js: sign in with the account registered on mobile');
  results.push([
    'Next.js with the mobile account',
    run(
      'npm',
      [
        'run',
        'test:e2e:live',
        '--',
        '--grep',
        '@after-mobile',
        '--output',
        'test-results/live-after-mobile',
      ],
      {
        cwd: repo('nextjs-starter'),
        env: liveEnv,
      },
    ),
  ]);
} catch (error) {
  results.push(['setup', false]);
  console.error(error instanceof Error ? error.message : error);
} finally {
  if (keep) {
    console.log(
      `\n[integration] Kept: ${composeCommand('down', '--volumes').map(shellQuote).join(' ')}`,
    );
  } else {
    spawnSync('docker', [...compose, 'down', '--volumes'], { stdio: 'ignore' });
    rmSync(scratch, { recursive: true, force: true });
  }
}

console.log('\n[integration] Results');
for (const [name, ok] of results)
  console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${name}`);
process.exitCode = results.every(([, ok]) => ok) ? 0 : 1;
