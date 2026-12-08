# Succeed / Failed draft for review (2026-12-08)

**Applied 2026-12-08** after the owner's review: every table below is in `curation/<code>.json`
under `scenarioResolutionOutcomes`, and the scenarios marked leave out stay without one.

Scenarios with two or more resolutions but no `scenarioResolutionOutcomes`, so their widgets show no
Succeed / Failed counts even with the Extra tab filled in. **Succeed** and **Failed** count toward
those numbers. **Neither** counts toward neither. Nothing is applied yet: mark changes here and the
tables go into `curation/<code>.json`.

The rule the existing tables follow: succeed = the objective met, the threat beaten or you got out;
failed = defeated, too late, or the threat won. Where ArkhamCards itself marks a resolution as a
campaign win or loss, that is followed.

## Part A: never done

No note says why these were left out.

### Edge of the Earth

**Ice and Death, Part I**

| Resolution    | What happens                        | Draft   |
| ------------- | ----------------------------------- | ------- |
| R1            | You survive the wilds and make camp | Succeed |
| No resolution | Each investigator defeated          | Failed  |

**Ice and Death, Part II**

| Resolution    | What happens                                      | Draft   |
| ------------- | ------------------------------------------------- | ------- |
| R1            | You find the teammates who wandered off           | Succeed |
| No resolution | The storm comes before you find them all, then R1 | Failed  |

**Ice and Death, Part III**

| Resolution    | What happens                            | Draft   |
| ------------- | --------------------------------------- | ------- |
| R1            | The team defeated the hunting creatures | Succeed |
| R2            | The team fled to the mountains          | Neither |
| No resolution | The team barely escaped the ice shelf   | Failed  |

Reviewed: R2 is Neither. Skipping Part III records the same "fled to the mountains", so without
the Extra tab a fled play and a skipped one look alike.

**To the Forbidden Peaks**

| Resolution    | What happens                                 | Draft   |
| ------------- | -------------------------------------------- | ------- |
| R1            | The team climbed to the summit               | Succeed |
| R2            | No summit, but a tunnel through the mountain | Failed  |
| No resolution | Each investigator defeated, then R2          | Failed  |

Reviewed: R2 is Failed. The tunnel costs you all your supplies.

**The Heart of Madness, Part I**: reviewed, leave out. It is push-your-luck like The Midnight
Masks: how many seals you placed matters more than a win or a loss, and the only real failure is
using a seal improperly (R3). A widget counts it instead: plays by seals placed, from the log's
Seals Placed (written at The Other Side), and how often a seal was used improperly.

**The Heart of Madness, Part II**

| Resolution    | What happens                                            | Draft   |
| ------------- | ------------------------------------------------------- | ------- |
| R1            | The madness is contained in its host (ArkhamCards: win) | Succeed |
| R2            | The facility was destroyed (ArkhamCards: win)           | Succeed |
| R3            | The team escaped the facility (ArkhamCards: win)        | Succeed |
| No resolution | The nameless madness escaped (ArkhamCards: lose)        | Failed  |

**Fatal Mirage** (all three times it is played)

| Resolution    | What happens                                          | Draft   |
| ------------- | ----------------------------------------------------- | ------- |
| R1            | You tumble back through the door to your sleeping mat | Succeed |
| No resolution | Each investigator defeated, you wake aching           | Failed  |

### The Innsmouth Conspiracy

**The Pit of Despair**

| Resolution               | What happens                                | Draft   |
| ------------------------ | ------------------------------------------- | ------- |
| R1                       | You get out of the flooding pit             | Succeed |
| No resolution (defeated) | You wash up on the shore and are pulled out | Failed  |

### The Feast of Hemlock Vale

**Hemlock House**

| Resolution    | What happens                            | Draft   |
| ------------- | --------------------------------------- | ------- |
| R1            | The horrors of the house are behind you | Succeed |
| No resolution | The walls close in and you flee         | Failed  |

**Dawn of the Second Day**: leave out. It has no defeat, and R1 to R3 only tell the morning's news
about Bertie.

**Dawn of the Final Day**

| Resolution    | What happens                                               | Draft   |
| ------------- | ---------------------------------------------------------- | ------- |
| R1            | Dr. Marquez has a hunch, then R2                           | Succeed |
| R2            | The plain start of the last day                            | Succeed |
| No resolution | Each investigator defeated, villagers pull you up, then R2 | Failed  |

Reviewed: R2 is Succeed.

**The Final Evening**

| Resolution    | What happens                                    | Draft   |
| ------------- | ----------------------------------------------- | ------- |
| R1            | You wound Mother Rachel and go on to the finale | Succeed |
| R2            | You failed her (ArkhamCards: lose)              | Failed  |
| R3            | The ascension begins (ArkhamCards: lose)        | Failed  |
| No resolution | Tied to the effigy (ArkhamCards: lose)          | Failed  |

### Guardians of the Abyss

**The Eternal Slumber**

| Resolution    | What happens                                  | Draft   |
| ------------- | --------------------------------------------- | ------- |
| R1            | The curse of slumber was lifted               | Succeed |
| R2            | You drained Neith and learned Xzharah's plans | Succeed |
| No resolution | Cairo sleeps and never wakes                  | Failed  |

**The Night's Usurper**

| Resolution    | What happens                   | Draft   |
| ------------- | ------------------------------ | ------- |
| R1            | The Day of Reckoning is coming | Failed  |
| R2            | The Abyss was saved            | Succeed |
| R3            | You join forces with Xzharah   | Succeed |
| No resolution | Then R1                        | Failed  |

Reviewed: R3 is Succeed. Joining Xzharah is hard to reach, and it is an early win for when you
can't save the Abyss.

### Fortune and Folly

**The Stakeout**

| Resolution    | What happens                                                     | Draft   |
| ------------- | ---------------------------------------------------------------- | ------- |
| R1            | You are thrown out of the casino and your description goes round | Failed  |
| R2            | The staff took no special interest in you                        | Succeed |
| No resolution | Then R1                                                          | Failed  |

## Part B: left out on purpose

These have a note in curation saying why. Each says whether I would keep it out. A table is a
proposal to change the earlier call, and applies only if you agree.

### The Dunwich Legacy

The note calls both "state-setting branches". They do have a "who did you save" axis.

**Extracurricular Activity**: change?

| Resolution    | What happens                                             | Draft   |
| ------------- | -------------------------------------------------------- | ------- |
| R1            | You rescued Professor Rice (the students were not saved) | Succeed |
| R2            | You rescued the students (Rice was kidnapped)            | Succeed |
| R3            | You defeated the Experiment (Rice was kidnapped)         | Succeed |
| R4            | You were knocked out and saved no one                    | Failed  |
| No resolution | You fled and saved no one                                | Failed  |

**The House Always Wins**: change?

| Resolution    | What happens                                                      | Draft   |
| ------------- | ----------------------------------------------------------------- | ------- |
| R1            | You fled the club without Dr. Morgan                              | Failed  |
| R2            | You rescued Dr. Morgan                                            | Succeed |
| R3            | No Dr. Morgan, but you saved Peter Clover and Naomi has your back | Succeed |
| R4            | You were dug out of the rubble                                    | Failed  |
| No resolution | You barely got out, then R1                                       | Failed  |

### The Circle Undone

**For the Greater Good**: the note calls it the Lodge allegiance branch where everyone survives. If
you want counts anyway:

| Resolution    | What happens                      | Draft   |
| ------------- | --------------------------------- | ------- |
| R1            | Carl Sanford slams the box shut   | Succeed |
| R2            | You slam the box shut yourself    | Succeed |
| R3            | You slay the guardian, at a cost  | Succeed |
| No resolution | You flee and the guardian emerges | Failed  |

### The Innsmouth Conspiracy

**The Vanishing of Elina Harper**: keep out. Its resolutions record which suspect you named, and
whether that was right is a separate note.

### The Feast of Hemlock Vale

The note calls the six day scenarios exploration forks. Three have a clear rescue, so I would add
them:

**The Lost Sister**: change?

| Resolution    | What happens               | Draft   |
| ------------- | -------------------------- | ------- |
| R1            | Elizabeth Peters was saved | Succeed |
| No resolution | She was not                | Failed  |

**The Twisted Hollow**: change?

| Resolution    | What happens                 | Draft   |
| ------------- | ---------------------------- | ------- |
| R1            | Bertie was rescued           | Succeed |
| R2            | Bertie was lost in the woods | Failed  |
| No resolution | Bertie was lost in the woods | Failed  |

**The Longest Night**: change?

| Resolution    | What happens               | Draft   |
| ------------- | -------------------------- | ------- |
| R1            | The captives were saved    | Succeed |
| R2            | Many captives were lost    | Failed  |
| R3            | All the captives were lost | Failed  |
| No resolution | All the captives were lost | Failed  |

Keep out **Written in Rock** and **The Thing in the Depths**: their endings are different fates
(Simeon, the Chelydran Hybrid), not better or worse. Keep out **The Silent Heath**: its no
resolution can end several ways.

### The Drowned City

Keep the dives out: R1 and R2 choose the next dive site. Keep out **The Doom of Arkham: Part I**,
which sets up the finale. One exception you may want:

**The Apiary**: change?

| Resolution    | What happens                                                               | Draft   |
| ------------- | -------------------------------------------------------------------------- | ------- |
| R1            | The pilgrims were saved                                                    | Succeed |
| R2            | The pilgrims were devoured                                                 | Failed  |
| R3            | You exterminated the alien parasites                                       | Succeed |
| No resolution | You escape the tunnels pulling a worm from your neck (a parasite weakness) | Failed  |
