# Deck, hand and discard pile

Drawing, searching, discarding, and getting cards back.

## Compounds

### c-draw

Refills your hand: draws cards for yourself or another investigator (the [Harvey Walters](/card/60201) engine).

For yourself or another investigator ([Harvey Walters](/card/60201)).

### c-deck-search

Searches an investigator's deck, or pays off being found by a search ([Mandy Thompson](/card/06002)).

Deck search: searches an investigator's deck or pays off being found by a search ([Mandy Thompson](/card/06002), beside the encounter deck's `deck-search-encounter`). Search is the wider family.

### c-player-deck-look-reveal

Looks at or reveals the top cards of an investigator's deck, yours or another's.

Looking ([Scrying](/card/01061)) and revealing ([Unbridled Knowledge](/card/12043)) both show the top of the deck, so a deck built to know what comes next wants both.

### c-deck-shuffle

Leaves a deck shuffled, so its top cards are no longer known.

The encounter deck or an investigator's, shuffled after a search ([Research Librarian](/card/01032)) or with a card shuffled into it ([Close Call](/card/01083), [Quantum Flux](/card/03196)).

### c-big-hand

Cares about how many cards are in your hand: scaling with, or raising, your hand size, or starting with more of them (e.g. [Laboratory Assistant](/card/02020), [Studious](/card/05276)).

Better with many cards in hand, or makes the hand bigger ([Laboratory Assistant](/card/02020), [Studious](/card/05276)).

### c-small-hand

Better with few cards in your hand: needs at most so many, or gets stronger the fewer you hold (e.g. [Last Chance](/card/04036)).

Better with few cards in hand ([Last Chance](/card/04036), [Madame Labranche](/card/03198)). [Patrice Hathaway](/card/06005) wants these.

### c-from-discard-pile

Gets value back out of the discard pile: play, commit, or put cards into play from it, or return them to hand or deck.

Plays, commits or puts into play from the discard pile, or returns its cards to hand or deck. Returning a committed skill to hand after the test (`recursion-skill`) never touches the discard pile.

### c-dreaming

Dreaming cards and everything that works with dreams.

Dreaming: the dreaming cards of Power of the Dreamlands and everything that works with dreams.

## deck

Decks: drawing, searching, looking at the top, discarding from them, and shuffling.

### deck-discard-*

Discards cards from a deck or from your hand.

### deck-discard-card-choose

Discard a card of your choice from your hand, often after drawing extra cards (e.g. [Scroll of Prophecies](/card/06116)).

Discard a card of your choice from your hand, despite the deck- prefix ([Mists of R'lyeh](/card/04029)). From the deck is `deck-discard-deck`.

### deck-discard-card-random

Discard a random card from your hand (e.g. [Liquid Courage](/card/02024)).

Discard a random card from your hand, despite the deck- prefix ([Liquid Courage](/card/02024), [Occult Records](/card/60256)). From the deck is `deck-discard-deck`.

### deck-discard-deck

Discard cards from a player deck, usually from the top (e.g. [Short Supply](/card/08071)).

Discard from the player deck ([Daredevil](/card/60318), [Key of Ys](/card/03315), [Scroll of Secrets](/card/05116)' bottom card).

### deck-discard-encounter

Discard cards from the encounter deck to thin out what's coming (e.g. [Scroll of Secrets](/card/05116)).

Discard from the encounter deck ([Split the Angle](/card/98008)).

### deck-draw-*

Draws cards.

### deck-draw-you

Draw cards from your deck (e.g. [Rabbit's Foot](/card/01075)).

### deck-draw-investigator

Lets you choose an investigator, possibly another player, to draw cards (e.g. [Cryptic Research](/card/01043)).

Any investigator, you included.

### deck-draw-fill-hand

Draw until your hand reaches a set size, so the number of cards varies (e.g. [Nothing Left to Lose](/card/06284)).

Draw up to your maximum hand size. `value` is "dynamic".

### deck-draw-encounter

Voluntarily draw cards from the encounter deck, usually for a payoff (e.g. [Drawn to the Flame](/card/01064)).

Draw from the encounter deck by choice ([Drawn to the Flame](/card/01064), [Delve Too Deep](/card/02111)).

### deck-draw-attached

Draws cards set aside under or attached to a card, not from a deck (e.g. [Ancestral Knowledge](/card/07303)).

Draw cards set aside under or attached to another card, not from a deck ([Ancestral Knowledge](/card/07303), [Hunting Jacket](/card/10121), [Mob Connections](/card/11059)).

### deck-look-*

Looks at the top cards of a deck, and what is done with them.

### deck-look-you

Look at the top cards of your deck, maybe reordering them, without searching (e.g. [Scrying](/card/01061)).

Look at the top cards of your deck, and reorder them or not, without taking a certain one out, which is `deck-search-*`. Revealing them for everyone to see is `deck-reveal-you` ([Unbridled Knowledge](/card/12043)). Another investigator's deck is `deck-look-investigator`. A card that looks at any investigator's deck has both, since yours is one of them ([Scrying](/card/01061)).

### deck-look-encounter

Looks at cards of the encounter deck (e.g. [Scrying](/card/01061)).

Look at cards of the encounter deck, in those words ([Gloria Goldberg](/card/11014) works on these). Revealing them is `deck-reveal-encounter`.

### deck-look-investigator

Look at the top cards of another investigator's deck, maybe reordering them (e.g. [Parallel Fates](/card/08066)).

Look at the top cards of another investigator's deck. Revealing them is `deck-reveal-investigator`.

### deck-look-place-bottom

Put a looked-at card on the bottom of its deck instead of back on top (e.g. [Alyssa Graham](/card/02232)).

A looked-at card goes to the bottom of the deck. Goes with a `deck-look-*` or `deck-reveal-*` tag, which says which deck ([Antediluvian Hymn](/card/10093) reveals).

### deck-look-to-hand

Adds cards you looked at to a hand, without searching (e.g. [Scroll of Secrets](/card/05116)).

Adds looked-at cards to your hand ([Friends in Low Places](/card/09060)) or to their owner's ([Scroll of Secrets](/card/05116)). It finds a card the way a search does, though the text does not search. Accompanies a `deck-look-*` tag.

### deck-reveal-*

Reveals cards from a deck for everyone to see.

### deck-reveal-encounter

Reveals cards from the encounter deck for everyone to see (e.g. [Antediluvian Hymn](/card/10093)).

Reveal cards of the encounter deck, seen by everyone, and deal with them ([Antediluvian Hymn](/card/10093), [Nature of the Beast](/card/09111)).

### deck-reveal-you

Reveal the top cards of your deck for everyone to see, maybe reordering them (e.g. [Unbridled Knowledge](/card/12043)).

Revealing, in those words ([Jeremiah Kirby](/card/08032)), or playing with the top card revealed ([Norman Withers](/card/08004)). Looking at them is `deck-look-you`. A card that reveals from any investigator's deck has `deck-reveal-investigator` too, since yours is one of them ([Black Market](/card/08055)).

### deck-reveal-investigator

Reveal the top cards of another investigator's deck for everyone to see (e.g. [Psychoanalysis](/card/60264)).

Revealing, in those words ([Heed the Dream](/card/09115) reveals from each investigator's deck). Looking at them is `deck-look-investigator`.

### deck-search-*

Searches a deck or a discard pile for a card.

### deck-search-discard

Search a discard pile, yours or another investigator's, for a card (e.g. [Smuggled Goods](/card/04010)).

### deck-search-encounter

Search the encounter deck for a card, usually to pull out an enemy (e.g. [On the Hunt](/card/03263)).

With `cardType: enemy`, it searches for an enemy to bring into play ([Kicking the Hornet's Nest](/card/09068), [Stalk Prey](/card/60567)). [Otherworld Codex](/card/06158) searches for any card, and has no `cardType`.

With `discardPile`, it searches the encounter discard pile too (["Where's the party?"](/card/11053)). An investigator's discard pile is `deck-search-discard`.

### deck-search-you

Search your deck for a card (e.g. [Research Librarian](/card/01032)).

### deck-search-investigator

Lets you choose an investigator, possibly another player, to search their deck for a card (e.g. [No Stone Unturned](/card/03026)).

Any investigator's deck, yours included.

### deck-search-reaction

Triggers when this card is among the cards searched from your deck (e.g. [Surprising Find](/card/06278)).

Reacts to being found: "[reaction] When you search your deck and X is among the searched cards" ([Occult Evidence](/card/06008), [Astounding Revelation](/card/06023), [Surprising Find](/card/06278)). It searches nothing itself, so it has no `range`.

### deck-shuffle-*

Shuffles a deck, or shuffles cards into it.

### deck-shuffle-encounter

Shuffle the encounter deck, usually after searching it (e.g. [On the Hunt](/card/03263)).

Shuffling back the cards a search, a look or a reveal left behind is this too ([Otherworld Codex](/card/06158), [Parallel Fates](/card/60415)): they never left the deck. A card that did, such as an enemy in play, is `deck-shuffle-into-encounter`.

### deck-shuffle-player

Shuffle an investigator's deck, usually after searching it (e.g. [Research Librarian](/card/01032)).

Shuffling back the cards a search, a look or a reveal left behind is this too ([Rabbit's Foot](/card/50010), [Jeremiah Kirby](/card/08032), [Psychoanalysis](/card/60264)): they never left the deck. A card that did, from your hand, play or discard pile, is `deck-shuffle-into-player`.

### deck-shuffle-into-encounter

Shuffle a card into the encounter deck, often an enemy in play (e.g. [Close Call](/card/01083)).

An encounter card you drew goes back too ([Dr. William T. Maleson](/card/02302), [Nine of Rods](/card/54009)), and so does one from outside the game ([Stargazing](/card/06027)). Shuffling the deck after searching it is `deck-shuffle-encounter`.

### deck-shuffle-into-player

Shuffle a card into an investigator's deck, from your hand, play or discard pile (e.g. [Quantum Flux](/card/03196)).

A card shuffling itself back instead of being discarded ([Winging It](/card/04272), [Improvised Shield](/card/09103)), a weakness sent back ([All In](/card/04309)), and bonded cards brought in ([Hallowed Mirror](/card/05313)) are this. Shuffling the deck after searching it is `deck-shuffle-player`.

## hand

Your hand: its maximum size, your opening hand, and effects that care how many cards are in it.

### hand-size-max-increase

Increases your maximum hand size, so you discard less at the end of the upkeep phase (e.g. [Laboratory Assistant](/card/02020)).

Increases the maximum hand size (e.g. "your maximum hand size is increased by 2").

### hand-opening-increase

Begins each game with more cards in your opening hand (e.g. [Studious](/card/05276)).

More cards in the opening hand: "You begin each game with 1 additional card in your opening hand" ([Studious](/card/05276)).

### hand-size-max-decrease

Reduces your maximum hand size, forcing more discards in the upkeep phase: a drawback (e.g. [Patrice Hathaway](/card/06005)).

Reduces the maximum hand size ([Patrice Hathaway](/card/06005) -3, [Pelt Shipment](/card/10109) -3). It is a drawback, so it is kept out of `c-big-hand`. `value` is the reduction, as a positive number.

## discard-pile

Getting cards back out of the discard pile, into your hand or your deck.

### discard-pile-to-hand

Return cards from your discard pile to your hand, or play them from there (e.g. [Scavenging](/card/01073)).

### discard-pile-to-deck

Puts cards from a discard pile back into a deck: the whole pile, chosen cards, or a card played from there (e.g. [Quantum Flux](/card/03196)).

A card that was in a discard pile ends up back in a deck: the whole pile ([Quantum Flux](/card/03196)), chosen cards ([Respite](/card/60577)), or a card used from the discard pile that then returns ([Isabelle Barnes](/card/12013), [Persistence](/card/10118), [Winging It](/card/04272)).

## recursion

Using cards again: getting them back from the discard pile, playing them from there, or returning them to hand to reuse.

### recursion-asset

Gets an asset back from the discard pile, into your hand or straight into play (e.g. [A Chance Encounter](/card/02270)).

With `self`, the card comes back itself ([Improvised Shield](/card/09103), [Moonstone](/card/06203)). Playing it straight from the discard pile is `recursion-play-from-discard` too ([William Yorick](/card/03005)).

### recursion-event

Gets an event back after it has been played, usually returning it from your discard pile to your hand (e.g. [The Book of War](/card/11020)).

Playing one from the discard pile is this too, with `recursion-play-from-discard` ([Wendy's Amulet](/card/01514)). With `self`, the card comes back itself ([Winging It](/card/04272), [A Glimmer of Hope](/card/06245)).

### recursion-skill

Returns a committed skill card to your hand, or lets you commit a skill again from your discard pile (e.g. [Try and Try Again](/card/04159)).

With `self`, the card comes back itself ([Persistence](/card/10118)).

### recursion-play-from-discard

Play a card directly from your discard pile, without returning it to your hand first (e.g. [Improvised Weapon](/card/04033)).

Plays a card straight from the discard pile, not returned to hand first.

### recursion-self-to-hand

Returns itself to your hand instead of being discarded, often when you succeed by enough, so you can use it again (e.g. [Opportunist](/card/01053)).

Returns itself to hand instead of being discarded, often when a test succeeds by enough.

### recursion-replay

Play an event a second time, or keep replaying it without it going to your discard pile (e.g. [Double, Double](/card/05320)).

Replay an event card in place ("play that event again as if it were in your hand": [Dayana Esperence](/card/05279), [Double, Double](/card/05320)). Distinct from `recursion-event` (returns from discard); resolving an ability again is `action-trigger-ignoring-cost`.

## investigator

Which investigators can have the card in their deck.

### investigator-restriction

Can only go in the deck of the investigator it names, like a signature card (e.g. [Roland's .38 Special](/card/01006)).

### investigator-trait-restriction

Can only go in the deck of an investigator with a trait it names, which makes it a Specialist card (e.g. [Library Pass](/card/11118)).

## bonded

Bonded cards: set aside outside your deck and brought in by their partner card.

### bonded-search

Searches your bonded cards for one, into your hand, your deck or play (e.g. [Hallowed Mirror](/card/05313)).

Searches your set-aside bonded cards, in those words ([Gate Box](/card/06013), [Hallowed Mirror](/card/05313), [Occult Lexicon](/card/05316), [Dream Diary](/card/06112), [Empty Vessel](/card/06276)). It is not a search of your deck, so it has no range and is not in `c-deck-search`. Taking a set-aside bonded card without searching is not this tag ([Vincent Lee](/card/09004), [Hank Samson](/card/10015)).

## dream

Dreaming cards: removing, moving or placing dreams, flipping cards facedown, and playing dreaming cards.

### dream-remove

Removes dreams from a dreaming card, so it wakes sooner (e.g. [Dream Mastery](/card/14008)).

Takes dreams off a dreaming card, so it wakes sooner ([Knight's Longsword](/card/14003), [Dream Mastery](/card/14008), [Idol of Bokrug](/card/14028)).

### dream-move

Moves dreams from one dreaming card to another (e.g. [Grimoire of Ages](/card/14016)).

Moves dreams from one dreaming card to another ([Grimoire of Ages](/card/14016), [Lunar Charts](/card/14017)).

### dream-place

Places dreams on a dreaming card, as a cost or a drawback (e.g. [Enchanting Fife](/card/14043)).

Places dreams on a card that is already dreaming, as a cost or a downside ([Enchanting Fife](/card/14043), [Lunar Sight](/card/14054)).

### dream-flip-asset

Flips a card in play facedown with dreams on it, as a cost, a drawback or instead of losing it (e.g. [Oathsworn](/card/14011)).

Flips a card in play facedown with dreams on it: an asset you control, as a cost or on a failed test ([Explorer's Sextant](/card/14057), [Dream Quest](/card/14060)), or the card itself instead of being defeated ([Oathsworn](/card/14011), [Luke Robinson](/card/14045)).

### dream-condition

Counts the dreams on a dreaming card (e.g. [Veil of Thalarion](/card/14048)).

Counts the dreams on a dreaming card ([Veil of Thalarion](/card/14048), [Sigil of Thalarion](/card/14052)).

### dream-play

Helps play dreaming cards: more of them, for no cost or with fewer dreams (e.g. [Staff of Atal](/card/14070)).

Helps play dreaming cards: more of them at once ([Staff of Atal](/card/14070)), for no cost ([Dalkura](/card/14030), [Sigil of Thalarion](/card/14052)), with fewer dreams ([Call of the Dreamlands](/card/14071)), or gives a card dreaming ([Oneiric Insight](/card/14021)).

## remove-from-game

Cards that remove themselves from the game for the rest of the scenario.

### remove-from-game-self

Removes itself from the game after use or as a cost: gone for this scenario, but unlike exile it needs no XP to return (e.g. [The Gold Pocket Watch](/card/02305)).

Removes itself from the game, for the rest of this scenario only. Exile is for the campaign.
