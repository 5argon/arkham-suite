# arkham-suite

The monorepo of two fan sites of Arkham Horror: The Card Game, https://arkham-starter.com and https://arkham.life, with Yarn workspaces.

## Sites

- [`starter`](starter) : https://arkham-starter.com
- [`life`](life) : https://arkham.life. Its README explains how to set up the repository and run a site.

## Shared packages

- [`ui`](ui) : Components both sites use.
- [`kohaku`](kohaku) : Types and utilities of the game, which every other package builds on.
- [`string`](string) : The game's terms, translated, made with Paraglide.
- [`icon`](icon) : The game's icons as Svelte components, made from [ArkhamCards' icomoon project](https://github.com/zzorba/ArkhamCards/blob/master/assets/icomoon/project.json).
- [`tags`](tags) : What every player card does, as tags.

## Data and tools

- [`cards-json`](cards-json) : Deno scripts that prepare `cards.json`, the database of every card in the game.
- [`campaign-data`](campaign-data) : The log entries, achievements and scenarios of every official campaign.
- [`mla`](mla) : Seasons of Major League Arkham.
- [`tsk-solver`](tsk-solver) : Simulates a campaign plan for The Scarlet Keys.
