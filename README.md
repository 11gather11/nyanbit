# Nyanbit

[日本語](README.ja.md) · [Learning goals (Japanese)](CONCEPT.md) · [Curriculum (Japanese)](CURRICULUM.md)

What happens to the name on a cat's tag when you change one line of JavaScript? Make a prediction, step through the code, then try the same idea with a favourite toy.

Nyanbit is a free, bilingual introduction to software development. The first lesson covers variables in Japanese and English. Learners can copy the lesson and a question into an AI tool of their choice. No account or API key is required.

Already built an app with AI? Open the English lesson at `/en/lessons/variables/#project` to explore why a profile and an older post might show different names.

## Run locally

Use Node.js 24 and pnpm 12. With Nix, run `nix develop` first. The workspace pins pnpm in the root package manifest.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL printed by Vite. The lessons are at `/ja/lessons/variables/` and `/en/lessons/variables/`.

## Verify a change

```sh
pnpm check
pnpm test
pnpm build
pnpm --filter @nyanbit/web exec playwright install --only-shell chromium
pnpm e2e
```

The build writes static assets to `apps/web/dist`. The browser test serves that build locally. See the [testing guide (Japanese)](docs/testing.md) for what belongs in CI. The Cloudflare Workers configuration serves static assets only. CI does not deploy.
