# v0.2.0 release candidate

G-NX1 closed on 2026-12-16. The [official December release](https://nextjs.org/blog/december-2026-security-release) confirms that the locked Next.js 16.5.2 candidate covers all eight advisories. Local browser and Docker checks passed.

## GitHub release notes

| Repository            | Changes                                                                                                                                                                                                                 |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| engineering-standards | Record the 16.5.2 compatibility checks and establish the [developer experience contract](../standards/developer-experience.md) for setup, discovery and releases.                                                       |
| react-native-starter  | Start the optional local sign-in demo with Metro or a platform command. Honor Expo environment overrides and show account instructions and device prerequisites.                                                        |
| nextjs-starter        | Start the optional sign-in demo with the web server. Honor CLI ports and coordinate the upload origin. Update Next.js to 16.5.2 with the December security fixes. Point users to the selected home examples and routes. |
| nestjs-starter        | Run Docker services, readiness checks, local migrations and watch mode with `npm run dev`. Keep `npm run start:dev` for prepared databases. Refuse production migrations and offer a temporary administrator demo.      |
| fullstack-starter     | Compose the new app revisions. Guide users through registration, shared accounts and selected examples. Track generated client URLs explicitly and guard local migrations.                                              |
| create-tamson-app     | Clarify starter choices, Docker requirements and demo behavior. Keep interactive and scripted generation and select the latest stable starter tags.                                                                     |
| tamson-starter-kits   | Update quick starts, the terminal walkthrough and module guides. Distinguish candidate evidence from public checks.                                                                                                     |

## Publication sequence

1. Confirm security gate closure in the [compatibility baseline](../compatibility/2026-12-baseline.md) before starting the approved publication sequence.
2. Release standards and the three apps with passing hosted CI. Use v0.2.0 Git tags for the templates. Keep the development package versions and generated app versions independent.
3. Confirm the final public app commit IDs match `stack.json`. Replace any changed pins, including squash merges and security fixes. Regenerate, verify the stack and its integration suite, then release it.
4. From a clean directory install the packed CLI. For each starter, run generation with its CI config and no source or ref override. Verify the selected tag and source commit in Git history and launch the project. Only then release the CLI using its documented trusted publishing workflow, review the staged tarball and approve with 2FA.
5. Confirm npm latest, provenance and default `npm create tamson-app` generation. Deploy the site last via GitHub Pages and check its live commands, guide links and release badges.
