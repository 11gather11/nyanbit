<p align="center">
  <img src="assets/icon.svg" alt="Tsukurimichi" width="128" height="128" />
</p>

# つくりみち (Tsukurimichi)

[日本語](README.ja.md) · [Open the course](https://tsukurimichi.11gather11.workers.dev/) · [Contributing](CONTRIBUTING.md)

Tsukurimichi, "the road you build along", is a course in Japanese for people who work in another field and want to become web engineers. It aims at the fundamentals that stay useful as AI writes more of the code: how systems work, how to judge a change, and how to decide what to build.

The course grows one app, a desk that takes requests from coworkers, through five stages: try it, build the screen, build the server and database, work with others, and ship it. It uses HTML, CSS, JavaScript, TypeScript, React, Node.js and PostgreSQL. A playground runs code in the page.

No beginner has tried the full course yet. The code in the text is assembled and tested automatically.

## Run locally

Use Node.js 24 and pnpm 12. The project pins its package manager in [package.json](package.json).

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the URL printed by the terminal. To run the checks and the Chromium tests locally:

```sh
pnpm --filter @tsukurimichi/learn exec playwright install chromium
pnpm check
pnpm test
pnpm e2e
```

[The curriculum](CURRICULUM.md) explains the goal, the five stages and what comes next. The [app guide](apps/learn/README.md) explains where pages and examples live. See [testing](docs/testing.md) and [delivery](docs/releasing.md) for the checks used on pull requests and on main.

Code and code samples use the [MIT License](LICENSE). Lesson text and original course illustrations use [CC BY 4.0](LICENSE-CONTENT.md).
