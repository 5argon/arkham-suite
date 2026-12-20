# @5argon/arkham-life

The site https://arkham.life, where players record their Arkham Horror: The Card Game campaigns and decks and get a profile out of them.

It is a SvelteKit app on Cloudflare Workers that renders only in the browser (`ssr = false`). There is no backend: a user's data is in their IndexedDB and in the files they save. What each feature does is explained in the site's own guides, in `src/lib/docs/guide`.

## Setting up

`life` uses the other packages of this repository, and most of them have to be built first. From the root of a fresh clone:

```sh
yarn install
(cd kohaku && yarn build)
(cd string && yarn paraglide && yarn build)
(cd campaign-data && yarn build)
(cd mla && yarn build)
(cd tsk-solver && yarn paraglide && yarn build)
(cd icon && yarn package)
(cd ui && yarn paraglide-compile && yarn svelte-kit sync)
(cd starter && yarn svelte-kit sync)   # yarn test needs it
```

Then write `life/.env`. Nothing runs without `PUBLIC_CARD_CDN_URL`.

| Variable                     | Default  | What it does                                                                                    |
| ---------------------------- | -------- | ----------------------------------------------------------------------------------------------- |
| `PUBLIC_CARD_CDN_URL`        | required | Where card images are loaded from                                                               |
| `PUBLIC_GOOGLE_API_KEY`      | none     | Opens profiles hosted on Google Drive                                                           |
| `PUBLIC_PLAYER_CARDS_ONLY`   | `true`   | Hides recording campaigns and the campaign pages of profiles. Set it to `false` to work on them |
| `PUBLIC_WIDGET_EDITING`      | `false`  | Lets users customize the widgets of a profile page                                              |
| `PUBLIC_CARD_TAG_SEARCH`     | `false`  | Links widgets to card tag searches on arkham-starter.com                                        |
| `PUBLIC_MAJOR_LEAGUE_ARKHAM` | `false`  | Turns on recording and showing Major League Arkham rounds                                       |

They are declared in `src/env.ts` and fixed when the site is built.

```sh
cd life
yarn svelte-kit sync
yarn paraglide-compile
yarn dev
```

## Commands

| Command                    | What it does                                                                                                                                                                                                                                |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `yarn dev`                 | Starts the dev server                                                                                                                                                                                                                       |
| `yarn check`               | Checks types                                                                                                                                                                                                                                |
| `yarn test`                | Runs the unit tests and watches for changes. `yarn test run` runs them once                                                                                                                                                                 |
| `yarn test:e2e`            | Builds the site and runs the Playwright tests in `e2e`. Run `yarn playwright install chromium` once before, and again when Playwright is upgraded. Tests that need real data are skipped unless `LIFE_E2E_DB` is the path of an `.ahlifedb` |
| `yarn lint`                | Checks formatting, then runs ESLint                                                                                                                                                                                                         |
| `yarn format`              | Formats every file                                                                                                                                                                                                                          |
| `yarn build`               | Builds the site with the switches in `.env`                                                                                                                                                                                                 |
| `yarn preview`             | Serves the last build                                                                                                                                                                                                                       |
| `yarn deploy`              | Builds the public release, whatever switches `.env` has, and puts it live on arkham.life                                                                                                                                                    |
| `yarn widget-cards`        | Checks that player card widgets list the cards kept in `tags/reference/widgets.json`. Each card that moved is written to `widget-cards-review.md`                                                                                           |
| `yarn widget-cards:accept` | Keeps the new lists                                                                                                                                                                                                                         |
| `yarn guide-diagrams`      | Redraws the diagrams of the guides                                                                                                                                                                                                          |
| `yarn docs:sync`           | Copies the images of the guides to `static/docs`. `dev` and `build` already do it                                                                                                                                                           |
| `yarn paraglide-compile`   | Turns `messages` into functions. `dev`, `build` and `test` already do it, and running it beside a dev server can break that server                                                                                                          |

While the dev server runs, a change in `ui` shows on open pages at once, and one in `ui/messages` after `yarn paraglide-compile` in `ui`. After a change in any other package, build that package and open pages reload. If the server then can't find one of its files, restart it.

## Where things are

| Path                          | What it has                                                                                                                                                                          |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/routes`                  | The pages. A profile is at `/p/<scope>/<handle>`, and `src/lib/profile/profile-scope.ts` explains the scopes                                                                         |
| `src/params`                  | The route matchers. The build runs them in plain Node, so they can't import `$lib` or JSON                                                                                           |
| `src/lib/database`            | The user's data: its shape and every edit to it (`document.ts`), the store pages read (`database.svelte.ts`), IndexedDB, the files, and the builder of profiles (`profile-local.ts`) |
| `src/lib/campaign`            | What is worked out from campaigns and decks, and the list of widgets (`profile`)                                                                                                     |
| `src/lib/components`          | The components. `profile` has the widgets, in folders that follow the pages of a profile                                                                                             |
| `src/lib/viewer`              | Opening someone else's profile from a file, Google Drive or Dropbox                                                                                                                  |
| `src/lib/data`                | Cards, card tags and taboo lists, copied in and never edited here                                                                                                                    |
| `src/lib/docs`                | The guides and the About page, in Markdown                                                                                                                                           |
| `messages`                    | The site's words, in folders that follow the pages                                                                                                                                   |
| `scripts/campaign-log-sheets` | Turns the official campaign logs into sheets the site can fill in. It has its own README                                                                                             |

A profile page never reads campaigns itself. `profile-local.ts` turns the database into a `ProfilePayload`, and the widgets draw that. An `.ahlifepro` is the same payload saved to a file, without the words `campaign-data` can give back.

## Files users save

All three are gzipped JSON, read and written in `src/lib/database`.

| File         | What it has                         | Its version                                         |
| ------------ | ----------------------------------- | --------------------------------------------------- |
| `.ahlifedb`  | The whole database                  | `DATABASE_FORMAT_VERSION` in `document.ts`          |
| `.ahlifecam` | Campaigns to hand to another player | `CAMPAIGN_SHARE_VERSION` in `campaign-share.ts`     |
| `.ahlifepro` | A profile to show others            | `COMPILED_PROFILE_VERSION` in `compiled-profile.ts` |

Raise the version when a change breaks the files people already have. No code converts old files: an older `.ahlifedb` is refused, and so is an `.ahlifepro` from before `MIN_COMPILED_PROFILE_VERSION`. An older `.ahlifecam` is still read, so `readCampaignShare` has to cope with it or refuse it.

## Making changes

| To                                  | Do                                                                                                                                                                                      |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Add or change a campaign widget     | Follow `.claude/skills/campaign-widget/SKILL.md` at the root of the repository                                                                                                          |
| Change what a profile's payload has | Raise `CACHE_VERSION` in `profile-cache.ts`. If it breaks `.ahlifepro`, raise `COMPILED_PROFILE_VERSION` too and add a line to `compiled-profile-versions.md`                           |
| Change which cards a widget lists   | Edit its filter in `src/lib/campaign/utils/card-filters.ts`, run `yarn widget-cards`, read what moved, then `yarn widget-cards:accept`                                                  |
| Change words                        | Edit `messages/<page>/en.json`. Keys are shared by every file, so start them with the page's name. A new folder goes in `project.inlang/settings.json`                                  |
| Add a page                          | Add its route, then list it in `src/lib/preload` so it opens at once: `profile-routes.ts` for pages under `/p`, where a test fails until you do, and `preloader.svelte.ts` for the rest |
| Add a guide page                    | Make a folder in `src/lib/docs/guide` with an `en.md`, which starts with its `title` and `order`. Its images go in the same folder                                                      |
| Take new cards                      | Run `yarn copy-cards` in `cards-json`                                                                                                                                                   |
| Take new card tags                  | Run `yarn release` in `tags`                                                                                                                                                            |
| Take a new taboo list               | Put `taboos.json` in `src/lib/data`, then follow the README of `tags`                                                                                                                   |

Names of campaigns, scenarios, achievements and log entries are not in `messages`. They come from `campaign-data`.
