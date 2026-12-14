# Nyanbit

[![CI](https://github.com/11gather11/nyanbit/actions/workflows/ci.yml/badge.svg)](https://github.com/11gather11/nyanbit/actions/workflows/ci.yml) [![Release](https://img.shields.io/github/v/release/11gather11/nyanbit)](https://github.com/11gather11/nyanbit/releases/latest)

[Start learning](https://nyanbit.11gather11.workers.dev/en/map/) · [Changelog and contributors](https://nyanbit.11gather11.workers.dev/en/changelog/) · [日本語](README.ja.md) · [Learning goals (Japanese)](CONCEPT.md) · [Curriculum (Japanese)](CURRICULUM.md) · [Contributing a lesson (Japanese)](CONTRIBUTING.md)

Pet the cat, choose a different reaction, then pet it again. When you're ready for code, step through a name change and watch the cat's tag.

Nyanbit is a free introduction to software development in Japanese and English. Learners can copy the lesson and a question into an AI tool of their choice. No account or API key is required.

Already built an app with AI? Open the English lesson at `/en/lessons/variables/#project` to explore why a profile and an older post might show different names.

## Run locally

Use Node.js 24 and pnpm 12. With Nix, run `nix develop` first. The workspace pins pnpm in the root package manifest.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL printed by Vite and visit the Life with a cat course at `/en/map/` or `/ja/map/`. Go from the top, or find a lesson by an app problem (`/en/map/#troubles`) or by skill (`/en/map/#skills`). This browser remembers completed activities and your place in the variables lesson. Progress does not sync across devices.

| Activity                                  | English path                      |
| ----------------------------------------- | --------------------------------- |
| Change how the cat reacts                 | `/en/lessons/first-steps/`        |
| Reorder the steps to photograph the tag   | `/en/lessons/sequence/`           |
| Connect inputs to outputs                 | `/en/lessons/input-output/`       |
| Compare states before a button press      | `/en/lessons/state/`              |
| Reopen the app to test saving             | `/en/lessons/save/`               |
| Follow the name change line by line       | `/en/lessons/variables/`          |
| Write one assignment                      | `/en/lessons/variables/#practice` |
| Run a program that calls the cat twice    | `/en/lessons/playground/`         |
| Compare names, ages and hunger flags      | `/en/lessons/data-types/`         |
| Feed a hungry cat using a condition       | `/en/lessons/conditions/`         |
| Ask for a set number of pets at once      | `/en/lessons/loop-count/`         |
| Compare a line inside and after a loop    | `/en/lessons/loop-scope/`         |
| Pet the cat three times                   | `/en/lessons/loops/`              |
| Send one notice for a batch of photos     | `/en/lessons/loop-notify/`        |
| Group care steps into a function          | `/en/lessons/functions/`          |
| Care for a list of cats                   | `/en/lessons/arrays/`             |
| Track each cat’s name and personality     | `/en/lessons/objects/`            |
| Find a counterexample to an AI suggestion | `/en/lessons/counterexample/`     |
| Debug AI-generated code using four cases  | `/en/lessons/debugging/`          |
| Build a cat care game                     | `/en/lessons/cat-game/`           |

Coding exercises support JavaScript, TypeScript and Python. The one-line exercise recognises a string assignment. The playground loads the selected runtime when you press Run and executes code in your browser. TypeScript runs without type checking.

For the final project, change a rule and test both a win and a loss. Keep up to five versions in this browser, or download an HTML file to play offline and reopen in the editor. The file includes the cat’s name and your notes.

## Verify a change

```sh
pnpm check
pnpm test
pnpm build
pnpm --filter @nyanbit/web exec playwright install --only-shell chromium
pnpm e2e
```

The build writes static assets to `apps/web/dist`. The browser test serves that build locally. See the [testing guide (Japanese)](docs/testing.md) for what belongs in CI. GitHub-hosted runners check changes and deploy the tested build from main to Cloudflare Workers.

[Browser runtime notices](apps/web/public/runtime-notices.txt)

## Licensing

Code and starter examples use the [MIT License](LICENSE). Lesson text and original pixel art use [CC BY 4.0](LICENSE-CONTENT.md).
