# Compiled profile format versions

`COMPILED_PROFILE_VERSION` in `compiled-profile.ts` is bumped on every breaking change to the `.ahlifepro` shape.

- 1: the first format.
- 2: standalones gain `wins` and `verdicts`; `standaloneModeOnly` and `standaloneModeOnlyBespoke` (Standalone Mode plays alone); `showStandalones` replaces `trackStandalones`, with `separateStandaloneMode`; `logSheets` (each Calendar campaign's log sheet values, with `showLogSheets`).
- 3: standalones gain `losses` (lost plays by difficulty).
- 4: a standalone page's blob drops `cardsEarned`; each standalone play gains `players` (and `multiHanded`).
