# Clues and locations

Finding clues, moving around, and what is at a location.

## Compounds

### c-discover-clue

Discovers clues, or more than one at a time (e.g. [Working a Hunch](/card/01037), [Deduction](/card/01039)).

Discover clue: discovers clues at a location, or more than one where it discovers them, by a test or not ([Working a Hunch](/card/01037), [Deduction](/card/01039)). `c-discover-clue-consequence` is the part that comes as a test's result.

### c-clue-handling

Does nothing where there are no clues: investigates, or discovers clues at a location (e.g. [Seeking Answers](/card/02023), [Working a Hunch](/card/01037)).

Does nothing without clues there: it investigates, or discovers or counts clues at a location ([Seeking Answers](/card/02023), [Working a Hunch](/card/01037), [Truth from Fiction](/card/04152)). Lowering a shroud is for investigating there ([Breach the Door](/card/09026)).

### c-investigate

The investigate mechanic: Investigate actions, at another location too, boosts and other skills for an investigation, a lower shroud, and extra clues from it (e.g. [Deduction](/card/01539)).

Investigates with an action, somewhere else ([Sixth Sense](/card/05158)), more easily ([Flashlight](/card/01587)) or for more clues ([Deduction](/card/01539)). An intellect boost in general is `c-intellect-boost`.

### c-discover-clue-consequence

Clues discovered as the result of a skill test, which a reaction after discovering clues answers (e.g. [Interrogate](/card/05020)).

Clue Consequence: clues discovered as a skill test's result, in ST.7 ([Interrogate](/card/05020) after a parley, [Deduction](/card/01039) after an investigation), which "after you discover clues" answers ([Trish Scarborough](/card/07003)). A discovery with no test ([Working a Hunch](/card/01037)) is not one, nor one by an ability of its own beside a test (`noTest`, [Alton O'Connell](/card/11033)).

### c-remote-clue

Gathers clues from a location other than your own: investigate or discover at a connecting, revealed, or any location ([Seeking Answers](/card/02023), [In the Know](/card/03027)).

Clues from a location other than yours ([Seeking Answers](/card/02023)). How many is `clue-discover-additional-*`.

### c-clue-drop

Places 1 of your clues on your location, as an effect or as a cost ([Forewarned](/card/03150), [Quick Study](/card/04154)).

Clue dropping, as players call it. Not several clues at once ([Captivating Discovery](/card/09047)), nor one from the token bank ([Mysteries Remain](/card/98005)). Rewards for placing your clues are `timing-after-place-clue` ([Research Notes](/card/09045)).

### c-clue-payoff

Payoffs that fire after a successful investigation or a clue discovery.

Rewards investigations you make with other cards ([Dr. Milan Christopher](/card/01033), [Scavenging](/card/01073), [Vault of Knowledge](/card/60202)). Not a boost while investigating ([Magnifying Glass](/card/01030), [Newspaper](/card/03313)), and not a card whose own investigation does more on a success ([Rite of Seeking](/card/02028), [Winging It](/card/04272), Pilfer, Clairvoyance), which is `skill-test-condition-successful` and `clue-discover-additional-this-location`.

### c-off-stat-investigate

Investigate with a stat other than intellect: use another stat instead ([Rite of Seeking](/card/02028)) or add one on top ([Lockpicks](/card/60305)).

Investigates without [intellect] ([Rite of Seeking](/card/02028)), or adds another skill ([Lockpicks](/card/60305)).

### c-mobility

Moves you or another investigator, gives a Move, or connects locations: repositioning, or moving as part of another action (e.g. [Pathfinder](/card/02108)).

Moves you or the performing investigator ([Duke](/card/02014), [Pathfinder](/card/02108)). [Elusive](/card/01050) is in this and in `c-evade`. [Duke](/card/02014) escapes nothing, so only in this.

## clue

Clues: discovering them (extra, or at other locations), placing them and moving them.

### c-warp

Moves you to a location that doesn't connect to yours, or connects locations that aren't (e.g. [Astral Travel](/card/03034)).

To any revealed location ([Pendant of the Queen](/card/06022)), one some connections away ([Esoteric Atlas](/card/60222)), the location of a card you attached ([Doppelgänger](/card/11058)), or between gates ([Open Gate](/card/06029)).

### clue-discover-additional-this-location

Discover additional clues beyond the normal amount, usually on a successful investigation (e.g. [Deduction](/card/01039)).

Discover more clues at the location than the normal amount, on a successful investigation ([Rite of Seeking](/card/02028), Divination's clue per charge spent) or on any discovery ([Newspaper (2)](/card/03313), [Trish Scarborough](/card/07003)). A standalone discovery effect is `clue-discover-*` instead.

### clue-discover-additional-connecting-location

On a successful investigation, discover clues at a connecting location, as well as or instead of the normal clue (e.g. [Seeking Answers](/card/02023)).

A successful investigation discovers clues at a connecting location ([Seeking Answers](/card/02023), [Professor William Webb](/card/08104)). Anywhere else is `clue-discover-additional-any-location`, and a discovery on its own is `clue-discover-*`.

### clue-discover-additional-any-location

On a successful investigation, discover clues at a location that can be anywhere, as well as or instead of the normal clue (e.g. [Shed a Light](/card/09108)).

A successful investigation discovers clues at another location anywhere: each revealed one ([Deciphered Reality](/card/02303)), the chosen enemy's ([Damning Testimony](/card/09059)). A connecting one is `clue-discover-additional-connecting-location`, and a discovery on its own is `clue-discover-*`.

### clue-discover-any-location

Discover clues at a location that can be anywhere, not just yours or a connecting one (e.g. [Connect the Dots](/card/05025)).

### clue-discover-connecting-location

Discover clues at a connecting location, or split them among your location and connecting ones (e.g. [Snitch](/card/10078)).

### clue-discover-your-location

Discover clues at your location directly, not as the result of a successful investigation (e.g. [Working a Hunch](/card/01037)).

### clue-place-your-location

Place clues on your location as an effect, usually your own clues and sometimes from the token bank (e.g. [Forewarned](/card/03150)).

Place a clue on your location as an effect, one of your own ([Forewarned](/card/03150), [Bizarre Diagnosis](/card/09046), [Analysis](/card/09049)) or from the token bank ([Mysteries Remain](/card/98005)). It is not discovering a clue (`clue-discover-*`) or extra clues during an investigation (`clue-discover-additional-*`). Placing your own clue as an ability cost is `cost-*-spend-clue` (Dr. Maleson).

### clue-move

Moves or places clues onto a location, investigator or card instead of discovering them (e.g. [Vantage Point](/card/04306)).

## location

Locations: moving investigators and enemies; shroud; connections; and effects scoped to your or a connecting location.

### location-create-connection

Creates a connection between locations that aren't normally connected, letting investigators move between them (e.g. [Open Gate](/card/06029)).

Connects locations that aren't ([Open Gate](/card/06029): "as if connected").

### location-move-*

Moves something from one location to another.

### location-move-enemy-any-location

Moves an enemy to any location you choose (e.g. [Banish](/card/05113)).

Also [Aetheric Current](/card/10006). One step to a connecting location is `location-move-enemy-connecting-location`, and changing where enemies go on their own ([Lure](/card/02156)) is `location-move-enemy-toward`.

### location-move-enemy-connecting-location

Moves an enemy to a connecting location (e.g. [Bait and Switch](/card/02034)).

"Once in a direction of your choice" is one step too ([Pete's Guitar](/card/90047)). `times` is how many locations when it is more than one, as in [Cyclopean Hammer](/card/08093)'s "up to two locations away". Bringing an enemy to your location is `location-move-enemy-to-you`, swapping places with it is `location-move-enemy-swap`, and any location at all is `location-move-enemy-any-location`.

### location-move-enemy-swap

You and an enemy swap places (e.g. [Ethereal Slip](/card/08108)).

Also the second choice of [Bait and Switch](/card/05282), "switch locations with it". You move too, so the card has `location-move-investigator-self` beside this.

### location-move-enemy-to-you

Pulls an enemy from another location to your location (e.g. ["Get over here!"](/card/60114)).

A card that can also send it the other way, "or vice versa" ([Gené Beauregard](/card/08099)), has `location-move-enemy-connecting-location` beside this.

### location-move-enemy-toward

Enemies that move go toward a location you choose, instead of where they would normally go (e.g. [Lure](/card/02156)).

It moves no enemy by itself. Making an enemy move now is another `location-move-enemy-*` tag.

### location-move-investigator-any

Moves an investigator you choose, not only yourself, to another location (e.g. [Shortcut](/card/02022)).

### location-move-investigator-self

You move to another location through a card effect, often without spending a move action (e.g. [Think on Your Feet](/card/02025)).

### location-move-investigator-performer

The investigator performing the skill test moves, so this skill can help a teammate reposition (e.g. [Survival Instinct](/card/01081)).

The performing investigator moves ("the evading/investigating/performing investigator"), who may be another player: `c-support`. Only you is `location-move-investigator-self` (Guts).

### location-clue-exist

Only works, or gets stronger, while there is at least 1 clue on your location (e.g. [Preposterous Sketches](/card/02186)).

### location-clue-zero

Only works when your location has no clues, or triggers when its last clue is discovered (e.g. [Connect the Dots](/card/05025)).

### location-enemy-zero

Only works when there are no enemies at your location, or moves you to a location with none (e.g. [Moment of Respite](/card/02273)).

### location-enemy-exist

Better with an enemy at your location: needs one there, or grows with how many (e.g. [Scene of the Crime](/card/04103)).

Gates or scales on enemies at your location, the mirror of `location-enemy-zero`: "if there is an enemy at your location" ([Scene of the Crime](/card/04103), [Fame](/card/60358)), "for each enemy at your location" ([Dial of Ancients](/card/11048)), "a location with an enemy" ([On Their Heels](/card/11120), [Trish Scarborough](/card/07003)).

### location-ignore-effects

Ignores effects or keywords on your location that would trigger while you act there (e.g. [Read the Signs](/card/06117)).

Ignore effects/keywords on your location while acting there ([Read the Signs](/card/06117): "ignore any effect or keyword on your location which would trigger during this investigation"). The location counterpart of `enemy-ignore-keyword`.

### location-shroud-dependent

Uses a location's shroud value as a number, such as a difficulty, cost or condition (e.g. [Lola Santiago](/card/04196)).

### location-shroud-reduction

Lowers a location's shroud, making it easier to investigate (e.g. [Flashlight](/card/01087)).

Lower a location's shroud ([Flashlight](/card/01087) -2, [Lantern](/card/03036) -1, [Otherworldly Compass](/card/04194) -X, [The Skeleton Key](/card/04270) setting it to 1). `value` is the reduction; "dynamic" when it varies or is a set value.

## remote

Acting at a distance: investigating, moving, or playing events as if you were elsewhere.

### remote-investigate

Investigate a location other than your own, as if you were there (e.g. [In the Know](/card/03027)).

Investigate a location other than your own ("as if you were there").

### remote-move

Move to a location that doesn't have to connect to yours, such as any revealed location (e.g. [Elusive](/card/01050)).

Moves to any revealed location, not just a connecting one.

### remote-play-event

Play an event as if you were at another location, such as a connecting one (e.g. [Luke Robinson](/card/06004)).

Plays an event as if at another location ([Luke Robinson](/card/06004), [Miguel de la Cruz](/card/60551)).
