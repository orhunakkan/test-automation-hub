# AGENTS.md

Instructions for AI coding agents working in `playwright-typescript-framework/`. Humans should start with the [README](README.md). The repository-wide rules in the root [AGENTS.md](../AGENTS.md) also apply.

## Stack

- Playwright Test 1.65.1, TypeScript 6.0.3, Node.js 22 or later
- ESLint 10 with `typescript-eslint` and `eslint-plugin-playwright`, Prettier 3
- `@axe-core/playwright` 4.14.0, for the accessibility tests
- Built-in HTML reporter
- Application under test: Folio at `https://dev.agenticlibrary.app`

TypeScript stays on 6.0.x: `typescript-eslint` 8.73 doesn't support TypeScript 7 yet.

## Accepted audit finding

`npm audit` reports a high-severity ReDoS in `picomatch` (GHSA-fc5q-39xc-vjpf), reached through `typescript-eslint` → `tinyglobby`. It's accepted for now (checked 18 November 2026):

- No fixed version exists. Every `picomatch` release up to the latest, 4.0.7, is affected, and the fix pull requests upstream aren't merged yet.
- npm's suggested fix, `npm audit fix --force`, downgrades `typescript-eslint` to 8.47.0, which doesn't support TypeScript 6. Don't run it.
- It isn't exploitable here. `picomatch` is a lint-time dependency only; typescript-eslint uses it only to expand `parserOptions.project` globs, which this config doesn't set; and it never receives untrusted patterns.

When a `picomatch` release above 4.0.7 fixes the advisory, update it (`npm update picomatch`, or an `overrides` entry if `tinyglobby` pins an older range), confirm `npm audit` is clean, and remove this section.

## Commands

Run from this folder.

| Task                      | Command                                           |
| ------------------------- | ------------------------------------------------- |
| All tests, both browsers  | `npm test`                                        |
| One browser               | `npm run test:chromium` or `npm run test:firefox` |
| One file                  | `npx playwright test tests/e2e/smoke.spec.ts`     |
| One test by title         | `npx playwright test -g "home page loads"`        |
| Show the browser          | `npm run test:headed`                             |
| Open the last report      | `npm run report`                                  |
| Type check                | `npm run typecheck`                               |
| Lint                      | `npm run lint`                                    |
| Format / check formatting | `npm run format` / `npm run format:check`         |

Before you finish a change, run `typecheck`, `lint`, `format:check` and the tests you touched.

## Native and Docker runs

- **Native** (the commands above): for interactive and agent work, such as headed runs, UI mode and `playwright-cli`.
- **Docker**: for full-suite runs, locally and in CI, using the same image. `docker compose run --rm --build tests` runs the whole suite; arguments after `tests` go to `playwright test`, for example `docker compose run --rm --build tests --project='firefox*'`.
  - The image is built from `Dockerfile` on `mcr.microsoft.com/playwright:v1.65.1-noble`. When you upgrade `@playwright/test`, change the image tag to the same version.
  - `compose.yaml` mounts this folder into the container, so test edits need no rebuild and reports land in the usual folders. `node_modules` comes from the image; rebuild after changing dependencies (`--build` does that).
  - The container runs as your host user (`HOST_UID`/`HOST_GID`, default `1000`).
  - Never run `docker compose config`: Compose reads `.env` and prints the credentials.

## CI

`.github/workflows/playwright.yml` (at the repository root) runs the Docker suite on the self-hosted runner, once with `--project='chromium*'` and once with `--project='firefox*'`, on pushes to `main` that change this folder. `CI=true` is passed into the container, so the config's CI settings apply. A failed run attaches `playwright-report/` and `test-results/`.

## Layout

```
fixtures/index.ts    # exports `test`, `expect`, the `member` and `admin` users, `memberBook`, and the `signIn`, `memberToken`, `seedMemberBook`, `memberBookId` and `axeViolations` fixtures
fixtures/pride-and-prejudice.json  # the member's book
pages/               # page objects
tests/
├── auth.setup.ts    # the `setup` project: saves each user's signed-in session
├── seed.spec.ts     # seed test used by the Playwright planner agent
├── a11y/            # accessibility tests
├── api/             # HTTP API tests
└── e2e/             # browser end-to-end tests
specs/               # Markdown test plans written by the planner agent
playwright.config.ts
```

- Locators follow Playwright's [recommended order](https://playwright.dev/docs/locators#quick-guide): `getByRole`, `getByLabel`, `getByText` and the other `getBy*` methods, with `getByTestId` last. `page.locator()` with a CSS or XPath string is a lint error (`playwright/no-raw-locators`). Folio gives every element a test touches a `data-testid` (see its `docs/conventions.md`, "Test ids"), so `getByTestId` is always there when no role, label or text fits.
- Page objects hold locators and actions; assertions belong in the tests.
- Import `test` and `expect` from `fixtures/index.js`, not from `@playwright/test`. The `.js` extension is required because the project uses `NodeNext` module resolution.
- `tests/seed.spec.ts` has no assertions on purpose, so the `playwright/expect-expect` lint warning on it is expected.

## Signing in

Follows Playwright's [Authentication](https://playwright.dev/docs/auth) guide. Tests start signed out.

- **Saved sessions:** the `setup` project (`tests/auth.setup.ts`) runs before `chromium`, `firefox` and the two portrait mobile projects. It signs the member and the admin in once each and saves their sessions to `playwright/.auth/member.json` and `admin.json`. A test that only needs to be signed in opts in with `test.use({ storageState: member.authFile })`.
- **`signIn(user)` fixture:** signs a user in with a `POST /login` request, not the form, into the test's own browser context. It sends the `Origin` header Folio requires, and throws if Folio doesn't redirect to `/library`.
- **Tests that end the session**, such as signing out or changing the password, call `signIn` for a session of their own. Folio deletes the session on sign-out, so a saved session would stop working for every other test in the run.
- Only the sign-in tests (`tests/e2e/sign-in.spec.ts`) go through the form, because the form is what they test.
- **Access tokens (API tests only):** Folio also accepts `Authorization: Bearer <token>` on `/api/me`, the `/api/tokens` endpoints and the shelves endpoints. The `memberToken` fixture creates a member token with `POST /api/tokens` (JSON `username`, `password`, `name`, `expiresInDays: 1`; no `Origin` needed), throws if that fails, and revokes the token with `POST /api/tokens/current` and `{ "intent": "revoke" }` when the test ends. A test sends it in `headers` on each request. Only the token-creation test (`tests/api/tokens.spec.ts`) calls `POST /api/tokens` itself, because creating is what it tests. An account can have only 10 live tokens, so a token that isn't revoked holds a slot until it expires.

## Wait for hydration

Before a test clicks or types on a page, open it with the page object's `open()` (`open(path)` on `BookPage` and `ReaderPage`), which waits for `<html data-hydrated="true">`. Don't use `page.goto` and then interact.

Firefox fires `load` before the route's code chunk has arrived. A click or a form submit in that window starts a navigation that aborts the chunk's download, and TanStack Router answers the failed import (`error loading dynamically imported module`) by reloading the page, which throws the action away: the sign-in form comes back empty, or the reader stays on page 1. This was issue #3. A test that only reads the page, or runs an accessibility scan (which waits for hydration itself), can navigate directly.

## The member's book

Folio has no public books: a signed-out library is empty, and each account reads only the books it imported. The library, book, reader and contents-drawer tests therefore sign in as the member (`storageState: member.authFile`) and use the member's own Pride and Prejudice.

- **Seeding:** the `setup` project's "seed the member's book" step calls the `seedMemberBook` fixture. It looks the title up on `/account/books` (`pages/my-books-page.ts`) and, only when it's missing, imports `fixtures/pride-and-prejudice.json` (chapter 1, two pages) with `POST /account/books/new`, `POST /account/books/<id>/chapters/<position>` and `POST /account/books/<id>/finish`, sending the `Origin` header. It writes the id to `playwright/.auth/member-book.json`. The book is kept between runs, because Folio allows only 10 imports an hour. Don't delete it in a test.
- **`memberBookId` fixture:** reads that id. Tests open `/account/books/<id>` and `/read/u-<id>/chapter-1`. `chromium-pixel-10-pro` and `chromium-galaxy-tab-s9` depend on `setup` for it.
- **Reading position:** the member's place in the book syncs through Folio, so the book page's button says "Continue reading" and opens the saved page once any run has turned a page. "start reading" accepts either. Opening `/read/u-<id>/chapter-1` always shows page 1.
- **Library links:** once there's a reading history, the library's "Continue reading" rail has a "Resume Pride and Prejudice" link, so `LibraryPage.book(title)` matches link names that start with the title.

## Accessibility

The accessibility tests (`tests/a11y/accessibility.spec.ts`) follow [wiki/05-accessibility.md](../wiki/05-accessibility.md) and run in the desktop projects.

- **`axeViolations()` fixture:** waits until the page has hydrated and no opacity or transform animation is running, then runs `AxeBuilder` with the tags `wcag2a`, `wcag2aa`, `wcag21a` and `wcag21aa`. It returns one line per violation, `id (impact): help at <first five targets>`, and doesn't assert. The test asserts the list is empty, after checking the expected screen is showing.
- Never exclude a rule or an element to make a scan pass. A violation is a Folio bug: report it.
- **Firefox crash:** in Firefox, locating anything inside the account menu (`<summary>` in the sidebar's `<details>`) with `getByLabel` or `getByText`, before or after an axe scan in the same page, crashes the page (`Page crashed`), every time. `getByTestId` and the scan alone don't. A minimal page with the same markup doesn't reproduce it, so it's a browser bug, not an accessibility failure. The signed-in library test therefore checks the "Sign in" link is gone, not that the account menu shows.

## Configuration and credentials

`playwright.config.ts` loads `.env` from this folder when it exists. Variables: `BASE_URL` (default `https://dev.agenticlibrary.app`), `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `MEMBER_USERNAME`, `MEMBER_PASSWORD`.

- Credentials live only in `.env`, which is gitignored. `.env.example` lists the variables with empty values.
- Read credentials from `process.env`. Never hardcode, log, print or commit them, and never put them in test titles or annotations.
- Don't open or print `.env`.
- Traces, videos and reports can contain typed values. `test-results/`, `playwright-report/`, `blob-report/` and `playwright/.auth/` are gitignored; keep it that way.

## Browsers

Only Chromium and Firefox: the desktop projects `chromium` and `firefox`, and the Chromium-only mobile projects below. Every project name starts with its browser, so `--project='chromium*'` or `--project='firefox*'` runs all of one browser's projects. Don't add WebKit, Edge or branded-Chrome projects.

## Mobile devices

The mobile layout tests emulate only the Pixel 10 Pro, the Galaxy Tab S9 and the Galaxy Tab S9 in landscape, in Chromium only, each as a project in `playwright.config.ts`: `chromium-pixel-10-pro`, `chromium-galaxy-tab-s9` and `chromium-galaxy-tab-s9-landscape`. Each project spreads Playwright's preset, whose `defaultBrowserType` is Chromium. Don't add Firefox mobile projects.

- `tests/e2e/mobile-portrait.spec.ts` runs in the Pixel 10 Pro and Galaxy Tab S9 projects, and `tests/e2e/mobile-landscape.spec.ts` in the Galaxy Tab S9 landscape projects. The test files hold no device settings.
- The desktop projects skip `mobile-*.spec.ts` files, and the mobile projects run only those.
- Don't add other devices or sizes.

## Playwright documentation

- Documentation: https://playwright.dev/docs/intro
- API reference: https://playwright.dev/docs/api/class-playwright
- Test agents: https://playwright.dev/docs/test-agents
- CLI for agents: https://playwright.dev/agent-cli/introduction

Check the documentation before using an API you aren't certain exists in Playwright 1.65.

## Agent tooling

Installed in this folder. It loads when the agent session starts in this folder.

- **`playwright-cli` skill** (`.claude/skills/playwright-cli/`): drive a real browser from the terminal with `npx playwright cli ...` to inspect pages and check locators. Its browser settings are in `.playwright/cli.config.json`.
- **Test agents** (`.claude/agents/`): `playwright-test-planner` (explores the app, writes a plan to `specs/`), `playwright-test-generator` (turns a plan into tests) and `playwright-test-healer` (runs failing tests and repairs them). They use the `playwright-test` MCP server in `.mcp.json`.

Generated files: don't edit `.claude/agents/`, `.claude/skills/playwright-cli/` or `.mcp.json` by hand. After upgrading Playwright, regenerate them:

```sh
npx playwright init-agents --loop=claude --project=chromium
npx playwright cli install --skills
```
