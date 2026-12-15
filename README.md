# Nyanbit

[![CI](https://github.com/11gather11/nyanbit/actions/workflows/ci.yml/badge.svg)](https://github.com/11gather11/nyanbit/actions/workflows/ci.yml) [![Release](https://img.shields.io/github/v/release/11gather11/nyanbit)](https://github.com/11gather11/nyanbit/releases/latest)

[Start with the cats](https://nyanbit.11gather11.workers.dev/en/) · [Open the course](https://nyanbit.11gather11.workers.dev/en/map/) · [Changelog and contributors](https://nyanbit.11gather11.workers.dev/en/changelog/) · [日本語](README.ja.md) · [Learning goals (Japanese)](CONCEPT.md) · [Curriculum (Japanese)](CURRICULUM.md) · [Contributing a lesson (Japanese)](CONTRIBUTING.md)

You gave Mochi breakfast. Your phone says “Fed”. Can Yui see it before her shift at the cat café?

Nyanbit is a free, bilingual introduction to the work engineers do. You can start without having used AI, typed code or made an app. Ask someone what they need, ask AI for a simpler explanation and test its suggestion under different conditions.

## Breakfast for Mochi

Open `/en/first/` or `/ja/first/` and tap the illustrated cat. The AI replies are examples. The phones and network are simulated. No account, typing or external AI service is required.

Run `pnpm prototype` to generate `apps/web/dist/en/Nyanbit.html` and `apps/web/dist/ja/Nyanbit.html`. Open either file in a browser with JavaScript enabled to play offline. Japanese narration is built in. English narration uses a local device voice when available. Run this command after `pnpm build` if you need both outputs. See the [pilot guide and audio notes (Japanese)](docs/first-job.md).

## Your first app

Start at `/en/` (Japanese at `/` or `/ja/`). Choose “Make my checklist” at `/en/notebook/`. Give the list a purpose, change its labels with a line like `stamp = "Packed"` and decide whether to hide checked items. “Try a copy” lets you test a suggestion without changing your real checkmarks.

“Save here” keeps one list in this browser, shared between both languages. Choose “Open my saved list” on the home page to return. Anyone using the same browser profile can see it. Clearing site data erases it.

“Save to file” makes an HTML file with all your items and marks. Open it in a browser to use it offline. Checks you make there last only while the file is open. To keep editing, choose “Open a file” in Nyanbit and save again. This project is separate from course progress.

## The neighborhood app studio

“I ticked both days. Where did Sunday go?” In the studio (`/en/studio/`), investigate problems the cats bring you and make something useful for your own neighborhood. Pick any starting point.

- **Experiment.** Start at `/en/studio/stamp/`. Print a label, change what a list shows, tell identical books apart, move a bell outside a loop and find out what survives a reload.
- **Test an AI suggestion.** At `/en/studio/ready/`, look for a case that separates two proposals. Try the one you choose on your own checklist.
- **Learn a new tool.** Investigate search and a festival form. Open the short manual and try different inputs at `/en/studio/form/`.
- **Make something.** At `/en/studio/make/`, build a choice card for shopping, schedules or a question of your own. At `/en/studio/deliver/`, try new wording and compare both versions with the same choices. Decide which one to keep.

Each of the ten stations includes a paper activity and another problem you can explore with JavaScript. Change the input or edit either program. The 20 cat activities offer more practice along the way.

The browser remembers which stations you tried. Download your card as an HTML file to use offline on a shared screen. It doesn’t send or collect replies. The worksheet at `/en/studio/#my-task` lets you record your own experiment in a text file. Download both before reloading the page, which clears your work.

## Run locally

Use Node.js 24 and pnpm 12. With Nix, run `nix develop` first. The workspace pins pnpm in the root package manifest.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL printed by Vite and choose “English” to play with the cats. The Life with a cat course is at `/en/map/` or `/ja/map/`. Go from the top, or find a lesson by an app problem (`/en/map/#troubles`) or by skill (`/en/map/#skills`). This browser remembers completed activities and your place in the variables lesson. Progress does not sync across devices.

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
