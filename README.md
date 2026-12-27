# Nyanbit

[日本語](README.ja.md) · [Open the course](https://nyanbit.11gather11.workers.dev/) · [Contributing](CONTRIBUTING.md)

Nyanbit is a course in Japanese for adults who are new to computers and AI. A library book has been returned, yet it still appears on tomorrow's packing list. Choose how to ask an AI, read one short piece of the code it returns, try it on a copy, then decide whether you would use it.

The course has eleven chapters in three parts. **Part 1 needs only a browser** and ends with a small shopping list app. Part 2 moves to your own computer with VS Code, Node.js and Git. Part 3 builds, uses and improves an app of your own. A playground runs HTML, CSS and JavaScript in the page.

No account is required. Chapter 1 ends with an optional request to Workers AI, and a prepared answer is always available. Use fictional examples if you send one.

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

[The curriculum](CURRICULUM.md) explains the goals, the order of the chapters and a later part for people who want to build software at work. The [app guide](apps/learn/README.md) explains where pages, examples and privacy boundaries live. See [testing](docs/testing.md) and [delivery](docs/releasing.md) for the checks used on pull requests and on main.

Code and code samples use the [MIT License](LICENSE). Lesson text and original course illustrations use [CC BY 4.0](LICENSE-CONTENT.md).
