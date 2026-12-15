# Compiled profile format versions

`COMPILED_PROFILE_VERSION` in `compiled-profile.ts` is bumped on every breaking change to the `.ahlifepro` shape.

- 1: the first format.
- 2: log sheets are written once in the outer file (`logSheets`, by campaign id); each profile body names its own in `logSheetIds`.
- 3: Edge of the Earth's `supplies` becomes `suppliesRecovered`, `suppliesKept` and `suppliesLost`.
- 4: an achievement carries `partlyInferred`, `acrossCampaigns`, `acrossScenarios` (`tally` or `rule`), the `scenario` it is earned in, `returnToOnly` and the `needsCards` it needs.
- 5: settings `tabooVersions` (`regular`, `taboo` or `both`) and `respectDeckTaboo` replace `countLatestTaboo`. A card count's `taboo` and a deck's `tabooHeld` say which decks hold a card as the latest taboo list has it. `stripOnlyOnCompile` replaces `stripInPrivate`, inverted. `checkboxes` gains `cardsGroupBy` and `investigatorsGroupBy`. A deck's `trauma` carries `limitReached` when its end is worked out from trauma reaching health or sanity, and `bothLimits` when it reached both. `traumaTally` is gone: Deaths & Insanities counts the decks. A Win/Loss Record row has no `inProgress`. Deck totals have no `commitIcons`. Format 4 files still read: their taboo setting comes back as both versions.
- 6: `majorLeagueArkham`, the Major League Arkham seasons played (each round's plays, `best` scored plays with their two `players`, 1P then 2P with their avatar cards and their decks' lists (`deck`, the description cut to 2000 characters), `metricBest`, `leagueRank` of `leaguePlaces`), and settings `showMajorLeagueArkham` and `showMajorLeagueArkhamTeams`. Format 4 and 5 files still read, with no seasons.
