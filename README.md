# GH-200

[![CI/CD](https://github.com/olemartin93/learn-gh-200/actions/workflows/ci-cd.yml/badge.svg?branch=main)](https://github.com/olemartin93/learn-gh-200/actions/workflows/ci-cd.yml)

An offline-first Progressive Web App for studying for the **Microsoft GH-200: GitHub Actions** exam.

**Open it:** https://olemartin93.github.io/learn-gh-200/

## Features

- **Swipeable TL;DR cards** — tap to flip, swipe right if you know it, left to see it again. Cards are scheduled with spaced repetition (Leitner boxes), so you review what you are about to forget.
- **Quizzes** — quick 10-question quizzes (new and missed questions first), quizzes by topic, a **Weak spots** review, and a timed **mock exam** (40 questions, 60 minutes).
- **Challenges** — hands-on practice: fill in the YAML, spot the bug, and put the steps in order.
- **Cheat sheet** — searchable limits, commands and exam tips.
- **Progress tracking** — exam readiness per topic, XP, daily goal and streak. Export/import a backup.
- **Works offline** and installs to your home screen. All data stays on your device.

## Trustworthy content

Every card, question, challenge and cheat-sheet entry links to the page of the **official GitHub Docs** it is based on.
The facts were checked against the GitHub Docs source in December 2026. Exam details link to **Microsoft Learn**.
A unit test fails the build if any item links to a non-official host.

> This is an unofficial study aid, not affiliated with Microsoft or GitHub. Always check the
> [official study guide](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/gh-200) for the current exam skills.

## Install on your phone

1. Open the link above in your phone’s browser.
2. **iPhone (Safari):** Share → *Add to Home Screen*. **Android (Chrome):** menu ⋮ → *Install app* / *Add to Home screen*.
3. Open it once while online; after that it works without a connection.

## Development

Requires Node.js 22+.

```bash
npm ci
npm run dev         # start the dev server
npm run lint        # ESLint (typescript-eslint strict, type-checked)
npm run typecheck   # strict TypeScript
npm test            # unit + component tests (Vitest, Testing Library)
npm run build       # production build with service worker
npm run test:e2e    # end-to-end tests incl. offline mode (Playwright, mobile Chrome)
npm run icons       # regenerate the PNG icons from scripts/icon.svg.mjs
```

Stack: React 19, TypeScript (strict), Tailwind CSS v4, Vite, `vite-plugin-pwa` (Workbox), React Router (hash routing for GitHub Pages).

## Deployment

The **CI/CD** workflow runs lint, type-check, unit and end-to-end tests on every pull request.
On `main` it also publishes the build to the `gh-pages` branch, which GitHub Pages serves.
Actions are pinned to full commit SHAs and kept up to date by Dependabot.

Content lives in `src/data/` — add cards, questions or challenges there; the content tests validate the structure.
