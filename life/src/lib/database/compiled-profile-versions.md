# Compiled profile format versions

`COMPILED_PROFILE_VERSION` in `compiled-profile.ts` is bumped on every breaking change to the `.ahlifepro` shape.

- 1: the first format.
- 2: standalones gain `wins` and `verdicts`; `standaloneModeOnly` and `standaloneModeOnlyBespoke` (Standalone Mode plays alone); `showStandalones` replaces `trackStandalones`, with `separateStandaloneMode`; `logSheets` (each Calendar campaign's log sheet values, with `showLogSheets`).
- 3: standalones gain `losses` (lost plays by difficulty).
- 4: a standalone page's blob drops `cardsEarned`; each standalone play gains `players` (and `multiHanded`).
- 5: each deck gains `xpPath` (XP spent by each version), `cardsIn` and `cardsOut` (the version each card came in or went missing at), for the single card pages. Optional, so format 4 still reads.
- 6: a multi-handed solo campaign, deck history campaign and standalone play gain `hands` (its numbered hands), shown as "2-Handed Solo". Optional, so older formats still read.
- 7: a side-story play gains `hostId` (its campaign's id) so the Plays widget can open that campaign's log sheet. Optional.
- 8: each deck's `xpPath` (XP spent by each version) becomes `earnedXp` (XP earned by each version), which the single card pages band removals and purchases by. Optional: an older file still reads, with all its removals and purchases at 0 XP.
- 9: a player's file (and each player sub-profile's) can carry `solo`, their solo play view: the same profile counting only their solo plays, with `soloView: true`. `soloClearGrid` is gone (the solo play view's own `clearGrid` is it), and `trueSoloClearGrid` is filled only in a solo play view that counts true solo apart. An older file still reads, without a solo play view.
- 10: `trueSoloClearGrid` is gone. With `solo`, a file can carry `trueSolo`, the same profile counting only the player's true solo plays (one deck), which a top page's True Solo Only shows. Each achievement family gains `group` (its chapter), and every tracked campaign is listed, played or not, in chapter order.
- 11: the trauma tally's `pyrrhic` (count and per event) becomes `won`: a winning final resolution that killed an investigator or drove one insane. The Drowned City blob's `artifacts` gains `allFive`, the plays that earned the five artifacts The Sepulchre of the Sleeper checks for (all but The Horror in Clay).
- 12: The Night of the Zealot blob: `midnightMasks.bestHaul` becomes `topInterrogations`, the 3 plays with the most cultists interrogated per difficulty (each a play reference: campaign id, difficulty, investigators, date, plus the cultists); `purist.investigators` becomes `purist.plays`, the Core Set only clears newest first as play references.
- 13: each scenario stat and each version stat gains `bestCampaignId`, the campaign that recorded its highscore (on a tie the harder difficulty, then the earlier play), so the highscore opens that campaign's log sheet.
- 14: ranked plays share one shape (`score`, optional `cards`, plus the play reference): The Night of the Zealot's `topInterrogations` plays carry `score` and `cards` in place of `cultists`, and The Dunwich Legacy blob gains `fewestBroodsEscaped`.
- 15: The Dunwich Legacy blob drops `broods` (plays per count of broods escaped); `fewestBroodsEscaped` shows those plays instead.
- 16: the body gains `playIds` (every campaign and Standalone Archive a count can be behind) and every tally gains optional `plays`, ascending indices into it; a standalone play in `history` gains `playIndex`. A file compiled with Campaigns behind a count off (`showCountedPlays`) has neither. The Path to Carcosa blob: `stranger` (plays per count of marks) becomes `mostStrangerMarks`, the 3 plays with the most Chasing-the-Stranger marks per difficulty; its listed cards (insane, possessed, randomized weaknesses) gain `campaignId`.
