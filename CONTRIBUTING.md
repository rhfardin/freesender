# Contributing to FreeSender

Start with [installation feedback](https://github.com/rhfardin/freesender/issues/new?template=installation.yml) or a [bug report](https://github.com/rhfardin/freesender/issues/new?template=bug.yml). A clearer setup step is a useful contribution. For a large change, open an issue first so we can discuss the approach.

## Run the demo offline

Use Node.js 24 or 26 and pnpm 10.18.0. From a clone of the repository, run these commands.

```sh
pnpm install --frozen-lockfile
pnpm demo
pnpm exec vitest run test/demo.test.ts
```

Open `dist/demo/index.html` directly in your browser. You can disconnect from the network after installation. The demo needs no Cloudflare login, mailbox, database or local secrets. Rebuild and refresh after edits. This file is separate from the dashboard build.

## Pick a first change

| What you noticed | Start here | Check the change |
| --- | --- | --- |
| A draft preview is confusing | [Demo examples](demo/examples.ts) and [controls](demo/index.html) | Add a matching case to [the demo tests](test/demo.test.ts), run the commands above, and try it with the keyboard. |
| A merge field renders incorrectly | [Merge values](src/core/content/merge.ts) | Add a small example and run `pnpm exec vitest run test/sequencing.test.ts`. |
| A quote changes the intent of a reply | [Reply rules](src/core/inbound/classify.ts) | Add both the direct request and the quoted version to [the reply tests](test/replies.test.ts). Run `pnpm exec vitest run test/replies.test.ts`. |
| An installation step is unclear | [First-run guide](docs/first-run.md) | Follow the changed steps with a new local database and stop at the draft screen. |

For a small documentation correction, a focused pull request with the steps you verified is enough. For a change to the demo, keep examples fictional and preserve offline operation. Avoid network calls, analytics, saved inputs and links containing message text.

## Run locally

Fork the project, clone your fork and follow the [local setup guide](docs/first-run.md#run-locally). Use a fresh local database and synthetic data. You can test setup and the review queue without connecting an inbox. Keep credentials in the ignored `.dev.vars` file.

## Make a change

1. Create a branch from the latest `main`. Keep each change focused on one problem.
2. Add a regression test for a bug where possible. For a UI change, describe how to verify it and include a screenshot with sample data.
3. For code changes, run these checks from the repository root.

   ```sh
   pnpm typecheck
   pnpm test
   pnpm build
   pnpm demo
   ```

   Tests use a local Workers runtime with test bindings and a migrated D1 database. No production account or live inbox is needed.
4. Open a pull request linking the issue. Explain the user-visible change, what you verified, and any migration or configuration required.

## Project conventions

- Keep platform-independent logic in `src/core`, Worker handlers in `src/worker` and dashboard components in `src/web`.
- Add new migrations instead of editing applied ones. Test migrations locally.
- Preserve the approval setting, suppression checks and protection against automatic retries when delivery is uncertain.
- Keep real messages, contact lists, passwords, tokens and deployment identifiers out of commits and public reports. For a suspected security issue, contact the maintainer privately before disclosing details.
