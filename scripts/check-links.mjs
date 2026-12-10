#!/usr/bin/env node
// Verifies that every relative Markdown link in this repository resolves to an
// existing file, and that every #anchor resolves to a heading in the target.
// External links (http, https, mailto) are not checked: this script must run
// offline and deterministically. Files under templates/ are skipped because
// their links are relative to the starter repository they will be copied into.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const root = resolve(dirname(new URL(import.meta.url).pathname), '..');
const skipDirs = new Set(['node_modules', '.git', 'templates']);

function markdownFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) {
      return skipDirs.has(entry.name)
        ? []
        : markdownFiles(join(dir, entry.name));
    }
    return entry.name.endsWith('.md') ? [join(dir, entry.name)] : [];
  });
}

// GitHub-style heading slugs: lowercase, drop punctuation except - and _, spaces to -.
function slug(heading) {
  return heading
    .trim()
    .toLowerCase()
    .replace(/`/g, '')
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');
}

function anchorsOf(file) {
  const anchors = new Set();
  const counts = new Map();
  let inFence = false;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (line.startsWith('```')) inFence = !inFence;
    if (inFence) continue;
    const match = /^#{1,6}\s+(.*)$/.exec(line);
    if (!match) continue;
    const base = slug(match[1]);
    const n = counts.get(base) ?? 0;
    anchors.add(n === 0 ? base : `${base}-${n}`);
    counts.set(base, n + 1);
  }
  return anchors;
}

function stripCode(text) {
  return text.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
}

const errors = [];
const files = markdownFiles(root);
for (const file of files) {
  const text = stripCode(readFileSync(file, 'utf8'));
  for (const [, target] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^(https?:|mailto:)/.test(target)) continue;
    const [pathPart, anchor] = target.split('#');
    const targetFile = pathPart ? resolve(dirname(file), pathPart) : file;
    const where = relative(root, file);
    if (!existsSync(targetFile)) {
      errors.push(`${where}: missing target ${target}`);
      continue;
    }
    if (anchor && statSync(targetFile).isFile() && targetFile.endsWith('.md')) {
      if (!anchorsOf(targetFile).has(anchor)) {
        errors.push(
          `${where}: missing anchor #${anchor} in ${relative(root, targetFile)}`,
        );
      }
    }
  }
}

if (errors.length > 0) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} broken link(s) in ${files.length} files.`);
  process.exit(1);
}
console.log(`All relative links resolve (${files.length} files checked).`);
