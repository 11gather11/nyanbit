# Nyanbit

[日本語](README.ja.md) · [Open the course](https://nyanbit.11gather11.workers.dev/) · [Contributing](CONTRIBUTING.md)

Nyanbit is a course in Japanese for people who work in another field and want to become web engineers. It aims at the fundamentals that stay useful as AI writes more of the code: how systems work, how to judge a change, and how to decide what to build.

**The course is being rebuilt from its goals.** The earlier lessons have been removed and remain in the Git history. For now the site has a playground that runs HTML, CSS and JavaScript in the page.

## Run locally

Use Node.js 24 and pnpm 12. The project pins its package manager in [package.json](package.json).

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the URL printed by the terminal. To run the checks and the Chromium tests locally:

```sh
pnpm --filter @nyanbit/learn exec playwright install chromium
pnpm check
pnpm test
pnpm e2e
```

[The curriculum](CURRICULUM.md) explains the goal, the five stages and what is still undecided. The [app guide](apps/learn/README.md) explains where pages and examples live. See [testing](docs/testing.md) and [delivery](docs/releasing.md) for the checks used on pull requests and on main.

Code and code samples use the [MIT License](LICENSE). Lesson text and original course illustrations use [CC BY 4.0](LICENSE-CONTENT.md).
