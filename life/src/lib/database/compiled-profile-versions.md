# Compiled profile format versions

`COMPILED_PROFILE_VERSION` in `compiled-profile.ts` is bumped on every breaking change to the `.ahlifepro` shape.

- 1: the first format.
- 2: log sheets are written once in the outer file (`logSheets`, by campaign id); each profile body names its own in `logSheetIds`.
- 3: Edge of the Earth's `supplies` becomes `suppliesRecovered`, `suppliesKept` and `suppliesLost`.
- 4: an achievement carries `partlyInferred`, `acrossCampaigns`, `acrossScenarios` (`tally` or `rule`), the `scenario` it is earned in, `returnToOnly` and the `needsCards` it needs.
