# Developer experience

This is the normative first-run contract for the CLI, every standalone and composed starter, and the website. The starter owns initialization under [ADR-0011](../adr/0011-project-generation-and-initialization.md). The CLI relays its result.

## Zero-Configuration First Run

After selection, every supported preset and module combination must start with the printed development command. Create ignored local configuration only when absent. Generate fresh secrets, coordinate available ports, origins and API addresses, start selected services, wait for readiness and apply local migrations. Preserve explicit settings and never migrate an unknown database automatically. Keep demo data, credentials and fallback behavior out of production. Report missing tools, external providers and failures with a concrete recovery step.

## Feature Discoverability

Describe what each choice enables and its dependencies before confirmation. Print the directory, commands, actual or dynamically reported URLs and applicable demo credentials. Each selected feature must have a reachable working example or API operation, or explain the external prerequisite if unavailable. Remove omitted examples and instructions with their modules. Keep replaceable examples separate from infrastructure.

## Progressive Disclosure

Retain the questionnaire, presets, custom selection, advanced options and non-interactive input. Lead with everyday choices. Show startup steps after installation, examples in the running app and implementation details in optional diagnostics and module guides.

## Documentation and Release Synchronization

Update manifests, CLI examples, generated README files, guides and website together. Validate supported combinations automatically and smoke-test clean generation, startup and failure recovery. Check official security advisories and the [release policy](ci-cd-and-release.md). Record immutable app pins and verify composition before releasing the stack. Verify default stable-tag resolution without overrides and the packed CLI. Publish matching release notes, package and website only after approval. Record open gates and distinguish candidate evidence from published versions.
