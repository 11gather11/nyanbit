# Nyanbit

[日本語](README.ja.md) · [Open the course](https://nyanbit.11gather11.workers.dev/) · [Contributing](CONTRIBUTING.md)

Nyanbit is a hands-on course in Japanese for adults who are new to computers and AI. A library book has been returned, yet it still appears on tomorrow's packing list. Pick what should stay, try an AI suggestion on a copy, then decide whether you would use it.

**Part 1 is playable.** All three chapters have prepared replies. No account or AI subscription is required. Use fictional examples if you choose to send a question to Workers AI. The site stores progress in your browser. You can download the practice files and your reflection.

## Run locally

Use Node.js 24 and pnpm 12. The project pins its package manager in [package.json](package.json).

```sh
pnpm install --frozen-lockfile
pnpm dev
```

The local build uses sample replies and has no AI binding. Open the URL printed by the terminal. To run the checks and the Chromium exercises locally:

```sh
pnpm --filter @nyanbit/learn exec playwright install chromium
pnpm check
pnpm test
pnpm e2e
```

[The curriculum](CURRICULUM.md) covers six parts and 22 planned chapters. The [app guide](apps/learn/README.md) explains the chapter folders, navigation and privacy boundaries. See [testing](docs/testing.md) and [delivery](docs/releasing.md) for the checks used on pull requests and on main.

Code and code samples use the [MIT License](LICENSE). Lesson text and original course illustrations use [CC BY 4.0](LICENSE-CONTENT.md).
