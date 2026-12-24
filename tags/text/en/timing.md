# Timing and conditions

When an ability can be used, how long it lasts, and what has to be true first.

## Compounds

### c-lasting-effect

Stays in effect for a while: until the end of the turn, phase, round or game, or until your next test (e.g. [Mind over Matter](/card/01036)).

A lasting effect, as the rulebook calls it (1.089): it outlasts the ability that made it. "For this test" is one too by the rulebook, but nearly every test effect is, so it is left out.

## timing

When an ability triggers: game and phase steps, skill test steps, and "when" / "after" windows.

An ordinary "[free]: +N skill value for this test" is used after the commits, not here: it has only `stats-mod-boost-in-test-*`.

Timing windows, regardless of whether the ability is action, free or reaction triggered, or Forced ([Tetsuo Mori](/card/06155) reacts where [Brother Xavier](/card/02106)'s twins are Forced). Every timing tag takes `timing`: "when" something happens, before it takes effect, or "after" it has, and for the steps of a phase or test also "before" and "at/if". An event has one tag for both ([Dodge](/card/01023) and [Daniela Reyes](/card/08001) are `timing-enemy-attacks`).

### timing-round-*

The start and the end of a round, a timing point of its own, not of any phase.

### timing-round-begins

Something happens at the start of each round (e.g. [Empirical Hypothesis](/card/09041), [Physical Training](/card/60131)'s refill).

"At the start of the round": a Forced ability ([Empirical Hypothesis](/card/09041)), a window to play in ([Tides of Fate](/card/07030)), or uses refilled each round ([Physical Training](/card/60131), [Runic Axe](/card/09022)). The mythos phase beginning is `timing-phase-mythos-begins`.

### timing-round-ends

Something happens at the end of the round (e.g. [Lure](/card/02156)).

"At the end of the round" or "when the round ends" ([Lure](/card/02156), [Mirror Form](/card/60465), [Grievous Wound](/card/09027)), after the upkeep phase ends, which is `timing-phase-upkeep-ends` ([Hired Muscle](/card/02027)).

### timing-phase-*

A step of the round.

### timing-phase-mythos-begins

Triggers when the mythos phase begins.

### timing-phase-mythos-place-doom

Triggers when doom is placed on the agenda during the mythos phase.

### timing-phase-mythos-check-doom

Triggers when the doom threshold is checked, such as when the agenda would advance (e.g. [Mystifying Song](/card/05018)).

### timing-phase-mythos-draw-encounter

Triggers at the mythos phase's "draw encounter cards" step, usually replacing your encounter draw (e.g. [On the Hunt](/card/03263)).

### timing-phase-mythos-ends

Triggers at the end of the mythos phase (e.g. [Dark Ritual](/card/07026)).

### timing-phase-investigation-begins

Triggers at the start of the investigation phase (e.g. [Joe Diamond](/card/05002)).

### timing-phase-investigation-turn-begins

Triggers when or after your turn begins (e.g. [Leo Anderson](/card/04001)).

### timing-phase-investigation-take-action

Triggers after an action is performed, such as repeating or undoing it (e.g. [Haste](/card/06239)).

### timing-phase-investigation-turn-ends

Triggers when or after your turn ends (e.g. [Peter Sylvestre](/card/02033)).

### timing-phase-investigation-ends

Triggers when the investigation phase ends (e.g. [Ultimate Sacrifice](/card/60480)).

### timing-phase-enemy-begins

Triggers when the enemy phase begins (e.g. [Infighting](/card/03314)).

### timing-phase-enemy-hunter-move

Triggers during the enemy phase step when unengaged hunter enemies move.

### timing-phase-enemy-attacks

Triggers during the enemy phase step when engaged enemies attack.

### timing-phase-enemy-ends

Triggers at the end of the enemy phase (e.g. [Hiding Spot](/card/03038)).

### timing-phase-upkeep-begins

Triggers when the upkeep phase begins.

### timing-phase-upkeep-reset-actions

Triggers at the upkeep phase step when investigators reset their actions.

### timing-phase-upkeep-ready-cards

Triggers at the upkeep phase step when exhausted cards ready.

### timing-phase-upkeep-draw-resource

Triggers at the upkeep phase step when each investigator draws 1 card and gains 1 resource.

### timing-phase-upkeep-check-hand-size

Triggers at the upkeep phase step when investigators check hand size and discard down to 8.

### timing-phase-upkeep-ends

Triggers at the end of the upkeep phase, in those words (e.g. [Hired Muscle](/card/02027)). The end of the round comes after it and is `timing-round-ends`.

### timing-skill-*

A step of a skill test, numbered ST.1 to ST.8 in the rules.

### timing-skill-st1-determine-skill-type

Triggers as a skill test begins, before cards are committed, such as changing which skill is tested (e.g. [Money Talks](/card/05029)).

### timing-skill-st2-commit-cards

Triggers when or after cards are committed to a skill test (e.g. [Grisly Totem](/card/05119)).

### timing-skill-st3-reveal-chaos-token

Triggers around revealing chaos tokens in a skill test, including "if a skull, cultist, tablet or elder thing is revealed" riders (e.g. [Shrivelling](/card/01060)).

### timing-skill-st4-apply-chaos-effect

Triggers as revealed chaos tokens' effects resolve, such as ignoring or reacting to their symbols (e.g. [Defiance](/card/04198)).

### timing-skill-st5-determine-skill-value

Triggers at the skill test step where your modified skill value is totaled, after chaos token modifiers apply.

### timing-skill-st6-determine-result

Triggers when a skill test would succeed or fail, while the result can still change (e.g. [Lucky!](/card/01080)).

### timing-skill-st7-apply-results

Triggers after you succeed at or fail a skill test, as its results are applied (e.g. [Lucky Cigarette Case](/card/04107)).

### timing-skill-st8-test-ends

Triggers when or after a skill test ends, once all its results have resolved (e.g. [Live and Learn](/card/04200)).

### timing-enemy-attacks

Triggers when an enemy attacks you or an investigator at your location (e.g. [Dodge](/card/01023), [Daniela Reyes](/card/08001)).

`timing` "when" is before the attack resolves, such as to cancel it ([Dodge](/card/01023)); "after" is once it has, even if it was canceled ([Daniela Reyes](/card/08001)).

### timing-enemy-spawns-your-location

Triggers when an enemy spawns at your location (e.g. [Disc of Itzamna](/card/60207)).

### timing-enemy-enters-location

Triggers when an enemy enters a location by moving or spawning, usually the location this card is attached to (e.g. [Snare Trap](/card/03199)).

An enemy enters a location (moves into or spawns at it): the Trap cycle's attached location ([Snare Trap](/card/03199), [Decoy Trap](/card/60562)), your location ([Gather Intel](/card/12036)). An enemy spawning specifically is `timing-enemy-spawns-your-location`.

### timing-leaves-play

Triggers when a card leaves play or is discarded, usually the card itself (e.g. [Key of Ys](/card/03315)). Being defeated is `timing-defeated`.

Window: a card leaves play, said in those words or as being discarded ([Key of Ys](/card/03315), [Remington Model 1858](/card/11022)). "When ... is defeated" is `timing-defeated`, though a defeated card leaves play too: `c-leaves-play` joins both.

### timing-defeated

Triggers when a card is defeated, usually the card itself (e.g. [Rookie Cop](/card/60157)), or one it watches (e.g. [Tommy Muldoon](/card/06001)'s assets).

Window: a card is defeated, usually the card itself ([Rookie Cop](/card/60157), [Bodyguard](/card/12016), [Leather Coat](/card/60521)'s exile), or one it watches ([Tommy Muldoon](/card/06001)'s assets, [Decorated Skull](/card/04026) after an investigator, Ally asset or enemy). "Would be defeated" is prevention, not this (Oathsworn). Defeating an enemy yourself is `timing-defeat-enemy`.

### timing-would-be-defeated

Triggers when you would be defeated, to keep you in the game (e.g. [Perseverance](/card/04111)).

Window: you would be defeated, by damage, horror or both ("damage and/or horror that would defeat you": [Perseverance](/card/04111), [Talisman of Protection](/card/08116); "when you would be defeated": [Cheat Death](/card/03310), [St. Hubert's Key](/card/03269)). `asset` when it is an asset that would be defeated ([Oathsworn](/card/14011)). Once the card is defeated it is `timing-defeated`.

### timing-take-damage

Triggers when damage is dealt to or placed on you or one of your cards; some count only damage from an enemy attack (e.g. [Guard Dog](/card/01021)).

Window: damage is dealt to / placed on you or one of your cards, "when" it is ([Armor of Ardennes](/card/03305), ["I've had worse…"](/card/05315), [Guard Dog](/card/01021)) or "after" ([Jim Culver](/card/12060), [Bandages](/card/08073)). `source: "enemy-attack"` when only an enemy attack's damage counts ([Guard Dog](/card/01021), [Flesh Ward](/card/60106), [Survival Knife](/card/04017), [Lesson Learned](/card/60124)).

### timing-take-horror

Triggers when horror is dealt to or placed on you or one of your cards (e.g. [Agnes Baker](/card/01004)); some count only horror from an enemy attack.

The horror twin of `timing-take-damage`, with the same `source` narrowing.

### timing-fail-test

Triggers when you fail a skill test (e.g. [Lucky!](/card/01080), [Rabbit's Foot](/card/01075)).

`timing` "when" is while it would fail, so a last-second boost can still save it ([Lucky!](/card/01080)); "after" is once it has failed, turning it into a benefit ([Rabbit's Foot](/card/01075)). A card's own "if you fail" clause is `skill-test-condition-fail`.

### timing-search-deck

Triggers when an investigator would search their deck or the encounter deck, improving the search (e.g. [Mandy Thompson](/card/06002)).

When an investigator would search a deck, the encounter deck included ([Mandy Thompson](/card/06002)). Being found is `deck-search-reaction`.

### timing-enters-play

Triggers after the card itself enters play, for a one-time effect on arrival such as a search or draw (e.g. [Research Librarian](/card/01032)).

### timing-successfully-investigate

Triggers each time you successfully investigate (e.g. [Dr. Milan Christopher](/card/01033)); a card's own "Investigate. If you succeed..." bonus doesn't count.

### timing-engage-enemy

Triggers when or after you become engaged with an enemy (e.g. [Zoey's Cross](/card/02006)).

"After you engage an enemy" trigger (e.g. [Zoey's Cross](/card/02006)).

### timing-evade-enemy

Triggers after you evade an enemy, or after an enemy at your location is evaded, an automatic evasion included (e.g. [Pickpocketing](/card/01046)). "After you successfully evade" is `timing-successfully-evade-enemy`.

Reaction/play window after an enemy is evaded (you evade, or an enemy at your location is evaded), the evade counterpart to `timing-engage-enemy`. Any evasion counts: an automatic one with no test ([Stray Cat](/card/01076)) or as another test's ST.7 result ([Cheap Shot](/card/03194)), as for [Rita Young](/card/05005) and [Covert Ops](/card/12008).

### timing-successfully-evade-enemy

Triggers after you successfully evade an enemy, which an automatic evasion is not (e.g. [Sticky Fingers](/card/12048)).

"After you successfully evade" ([Sticky Fingers](/card/12048), [Lucius Galloway](/card/11004)): only a successful evasion attempt. An enemy evaded automatically is evaded but not successfully evaded, so it triggers only `timing-evade-enemy`. "Successfully evaded or defeated" ([Microscope](/card/10042)) takes this one.

### timing-defeat-enemy

Triggers after you (or someone at your location) defeat an enemy (e.g. [Roland Banks](/card/01001)); a weapon's own "if this attack defeats" bonus doesn't count. Your own card being defeated is `timing-defeated`.

"After you defeat an enemy" ([Roland Banks](/card/01001)), or one at your location is defeated ([Bounty](/card/60161)), or an attached enemy ([On the Hunt](/card/08028)). A weapon's own "if this attack defeats" bonus doesn't count. Your own card being defeated is `timing-defeated`.

### timing-play-card

Triggers when or after you play a card of a certain trait or type, such as a Spell or any event (e.g. [Heirloom of Hyperborea](/card/01012)).

Reaction/forced trigger firing "after you play a card" of trait X ([Heirloom of Hyperborea](/card/01012): a Spell) or of card type Y ([Wendy's Amulet](/card/01014), Double Double: "after you play an event"). Give at least one of `trait` / `cardType`. Distinct from trait-support-X (synergy, not a timing window).

### timing-heal-horror

Triggers after you heal horror, rewarding the healing rather than doing it (e.g. [Carolyn Fern](/card/05001)).

"After a card effect heals horror" ([Carolyn Fern](/card/05001), [Hypnotic Therapy](/card/05007)). Healing it is `heal-*`.

### timing-heal-damage

Triggers when or after you heal damage, rewarding the healing rather than doing it (e.g. [Vincent Lee](/card/09004), [Surgical Kit](/card/09056)).

"After (or when) a card effect heals damage" ([Vincent Lee](/card/09004), [Surgical Kit](/card/09056)). Healing it is `heal-*`.

### timing-discover-clue

Triggers after you discover clues by any means, with or without a test, or after the last clue at your location is discovered (e.g. [Alice Luxley](/card/05151)).

"After you discover a clue", with a test or without ([Alice Luxley](/card/05151), [Hawk-Eye Folding Camera](/card/05154)). After a successful investigation is `timing-successfully-investigate`.

### timing-discard-from-hand

A payoff after you discard cards from your hand (e.g. [Lawrence Carlisle](/card/11083)).

Reaction window "after you discard 1 or more cards from your hand" ([Lawrence Carlisle](/card/11083), [Ample Supplies](/card/11089), [George Barnaby](/card/11017)): a payoff for discarding, not the discarding itself (`cost-discard-card`).

### timing-place-clue

Triggers after your clues are placed on your location or spent, rewarding the clue droppers (e.g. [Press Pass](/card/09055)).

Reaction window after your clues are placed on your location, or spent ([Research Notes](/card/09045), [Press Pass](/card/09055)): a payoff for the clue-dropping cards (`clue-place-your-location`, `cost-*-spend-clue`), not discovery, which is `timing-discover-clue`.

### timing-draw-card

Triggers when or after you draw cards from your deck (e.g. [Dream-Enhancing Serum](/card/06159)); not encounter draws, nor a card reacting to being drawn itself.

Reaction window "after you draw a card" (conditions may narrow which card: [Dream-Enhancing Serum](/card/06159) fires on drawing a duplicate). Not for a card reacting to drawing itself ([Cryptic Writings](/card/60215): a play-from-hand trigger) and not for encounter draws (["You handle this one!"](/card/04028)).

### timing-draw-self

Reacts to being drawn itself, usually to be played on the spot (e.g. [Cryptic Writings](/card/60215), [Winds of Power](/card/08063)).

The card reacts to being drawn itself: "[reaction] After you draw [Cryptic Writings](/card/60215) during your turn: Play it" ([Winds of Power](/card/08063), [Quick Shot](/card/11031)). Read off the text, never written.

### timing-seal-cancel-ignore-token

Triggers after you seal, cancel or ignore a chaos token, or checks whether you did so this round (e.g. [Oculus Mortuum](/card/11038)).

Reaction window after you seal, cancel, or ignore a chaos token, the payoff for token control in The Drowned City ([Agatha Crane](/card/11007)'s turn-end trigger, [Oculus Mortuum](/card/11038) accumulating evidence). Distinct from the control effects themselves (`chaos-seal-*`, `cancel-chaos`, `chaos-ignore-*`), which these cards reward rather than perform.

### timing-during-your-turn

Can only be played or used during your turn, or triggers on something you do during your turn (e.g. [Working a Hunch](/card/01037)).

### timing-play-when

Played only when, after or if something happens, read off the card's "Play when..." (e.g. [Ward of Protection](/card/01065)). Not "Play only during your turn".

Its play instructions name a moment or a condition, read off the text like Fast: "Play when you draw a non-weakness treachery" ([Ward of Protection](/card/01065)), "Play after...", "Play only if...", "Play only as your first action", "Play during a skill test", "Play immediately after...", "Play this card only after..." ([Honed Instinct](/card/09061)), "Play during your turn only if..." ([End of the Road](/card/09104)). Not "Play only during your turn" (`timing-during-your-turn`) nor "Play during any player window", which is the same as when you can use a [free] ability.

### timing-game-*

The start or the end of the game.

### timing-game-draw-opening-hands

Triggers before, when or after you draw your opening hand, such as setting cards aside or changing its size (e.g. [Stick to the Plan](/card/03264)).

### timing-game-begins

Takes effect as the game begins: start with a card in play or extra resources, or put a card from your opening hand into play (e.g. [Ace of Swords](/card/05023)).

### timing-game-ends

Triggers when the game ends (or when you resign or are eliminated), often costing or rewarding you based on the card's state (e.g. [Green Man Medallion](/card/98002)).

## duration

How long an effect lasts: until the end of the turn, phase, or round, or until the next time something happens.

### duration-until-end-game

The effect lasts until the end of the game (e.g. [Transfiguration](/card/11076)).

### duration-enemy-phase

The effect applies during the enemy phase (e.g. [Lure](/card/02156)).

### duration-next

A one-shot effect that applies to your next skill test, attack, or similar event, then ends (e.g. [Fieldwork](/card/03024)).

A one-shot effect that applies to the next occurrence of something (usually your next skill test or attack) and then ends: [Fieldwork](/card/03024), [Iron Sights](/card/60163), [One in the Chamber](/card/09029), [The Red Clock](/card/08053). Distinct from the until-end-* family, which lasts the whole window.

### duration-until-end-phase

The effect lasts until the end of the phase (e.g. [Encyclopedia](/card/60208)).

### duration-until-end-round

The effect lasts until the end of the round (e.g. [Mind over Matter](/card/01036)).

### duration-until-end-turn

The effect lasts until the end of the turn (e.g. [Will to Survive](/card/01085)).

## delayed-effect

Something set up to happen later, on its own, as the rulebook's delayed effects (1.039).

### delayed-effect

Sets up something to happen later on its own, such as returning a card to your hand at the end of your turn (e.g. [Sleight of Hand](/card/03029)). When is `at`.

Happens at that moment like a Forced ability, without being one printed on a card: at the end of your turn ([Hit and Run](/card/09066), [Backstab](/card/60329)), the round ([A Chance Encounter](/card/02270), [Tides of Fate](/card/07030)), the phase ([Joe Diamond](/card/05002)), at the start of the next phase ([Black Market](/card/08055)) or the end of the game ([Memories of Another Life](/card/11125)). Not when the current test ends ("after this test ends, draw 1 card"), which nearly every test card does.

## phase

Skipping or repeating a phase.

### phase-skip

Skips a phase or a step of one, such as drawing encounter cards in the mythos phase (e.g. [The Gold Pocket Watch](/card/02305)).

Skip a phase or a phase step ([The Gold Pocket Watch](/card/02305); [A Watchful Peace](/card/07269) and [Deliverance](/card/11079) skip the mythos "draw encounter cards" step).

### phase-repeat

Repeats an entire phase, such as taking a whole extra investigation phase (e.g. [Ultimate Sacrifice](/card/60480)).

Repeat an entire phase ([The Gold Pocket Watch](/card/02305), [Ultimate Sacrifice](/card/60480) repeating the investigation phase).

## condition

Effects that only work, or scale, at a threshold: resources, sanity, cards in hand, clues, or copies.

### condition-resource

Only works or scales based on how many resources you have, whether a big pile or none at all (e.g. [Dark Horse](/card/02234)).

Gates or scales on the investigator's current resource count.

### condition-sanity

Only works or scales based on your remaining sanity, most often when it is 3 or lower (e.g. [Say Your Prayers](/card/03116)).

Gates or scales on the investigator's current remaining sanity.

### condition-health

Only works based on your remaining health, most often when it is 3 or lower (e.g. [Sacrificial Doll](/card/60458)).

Gates on the investigator's current remaining health, the twin of `condition-sanity` ([Sacrificial Doll](/card/60458): 3 or fewer).

### condition-damage-on-you

Scales with, or needs, the damage on you (e.g. [Rough](/card/60572)).

Gates or scales on the damage on the investigator: scales with it when there's no threshold ([Rough](/card/60572) gains a wild icon per 2 damage), or needs at least `value` ([Sophie](/card/03009) flips at 5 or more).

### condition-horror-on-you

Scales with, or needs, the horror on you (e.g. [Fight or Flight](/card/03155)).

The same for the horror on the investigator ([Fight or Flight](/card/03155)'s +X, [Commune with the Cosmos](/card/60282)'s X clues).

### condition-hand-size

Only works or scales based on how many cards are in your hand (e.g. [Higher Education](/card/60211)).

Needs a number of cards in your hand, with the `value` ([Higher Education](/card/60211) at 5 or more), or grows with each of them, without one ([Extensive Research](/card/60216)). `min` is better with more cards and `max` with fewer ([Last Chance](/card/04036)).

### condition-engaged-alone

Only works when the enemy is the only one engaged with you (e.g. [Machete](/card/01020)).

The enemy must be the only one engaged with you ([Machete](/card/01020)).

### condition-clue-held

Only works or scales based on how many clues you control (e.g. [Newspaper](/card/02155)).

Depends on the clues you hold: at a threshold ([Newspaper](/card/02155), 2 or more), or scaling with them ([Search for the Truth](/card/02008)), without `comparison` and `value`.

### condition-copies

Cares about multiple copies of a card, usually itself, whether in play, in hand, in your discard pile, or committed (e.g. [Three Aces](/card/06199)).

Depends on several copies of a card, its own unless `of` says otherwise: [Segment of Onyx](/card/06021) (3 in play), [Three Aces](/card/06199) (3 committed), [Fortuitous Discovery](/card/06034) (in the discard pile), [Dream-Enhancing Serum](/card/06159), [Mind's Eye](/card/06328), [Spiritual Resolve](/card/06323), [Easy Mark](/card/06026) (in hand). `of: "chosen"` is another card you pick ([Lucid Dreaming](/card/06205)). `zone` is where they are counted.

### condition-failed-tests

Scales with how many skill tests were failed (e.g. [Lifeline](/card/09110)).

Scales with how many skill tests an investigator failed ([Lifeline](/card/09110)).

### condition-actions

Scales with how many actions were taken this turn, round or phase, or spent on the ability (e.g. [Pay Day](/card/04233)).

Scales with how many actions were taken: "for each action you performed this turn" ([Pay Day](/card/04233), [Calculated Risk](/card/09070)), "this round" ([Center Stage](/card/60357)), "completed by any investigator this phase" ([Take the Initiative](/card/04150)), or "being spent" on this ability ([Chicago Typewriter](/card/02304)). Not "Play only as your first action", which gates on no action yet.

### condition-damage-horror-taken

Scales with the damage and/or horror you just took, "for each point of damage and/or horror you took" (e.g. [Blood Will Have Blood](/card/08079)).

Scales with the damage and/or horror you just took, "for each point of damage and/or horror you took" ([Blood Will Have Blood](/card/08079), [Retribution](/card/60473)).

### condition-assets-defeated

Scales with the assets its effect defeated, "for each asset defeated" (e.g. [Wrong Place, Right Time](/card/10115)).

Scales with the assets its effect defeated, "for each asset defeated by this effect" ([Wrong Place, Right Time](/card/10115)).

### condition-additional-tokens-revealed

Scales with the chaos tokens revealed beyond the first, "for each additional chaos token revealed" (e.g. [Confidence](/card/11097)).

Scales with the chaos tokens revealed beyond the first, "for each additional chaos token revealed during this skill test" ([Confidence](/card/11097)).
