# Doom and the encounter deck

Doom, and what is drawn from the encounter deck.

## Compounds

### c-doom-control

Keeps doom from advancing the agenda: remove it, move it, or stop it counting or being placed ([Mystifying Song](/card/05018), [Moonlight Ritual](/card/02267), [Fortune or Fate](/card/05237)).

Takes doom off, moves it, or keeps it from counting or being placed ([Mystifying Song](/card/05018), [Moonlight Ritual](/card/02267), [Fortune or Fate](/card/05237)).

### c-agenda-doom

Works on the agenda's doom: takes doom off it or off any card in play, cancels doom placed on it, or keeps it from advancing (e.g. [Fortune or Fate](/card/05237), [Hallow](/card/07301), [Mystifying Song](/card/05018)).

The agenda's own doom clock: doom taken off the agenda ([Burn After Reading](/card/08076), [Fickle Fortune](/card/09118)) or off any card in play, the agenda among them ([Hallow](/card/07301)), doom cancelled as it is placed on a scenario card ([Fortune or Fate](/card/05237)), or the agenda kept from advancing ([Mystifying Song](/card/05018)). Doom on your own cards or an enemy is `c-doom-control` only.

### c-doom-play

Places doom on your own cards or on an enemy for a benefit, cleans it up, or plays off of it ([Marie Lambeau](/card/05006), [Amina Zidane](/card/09011)). Removing doom from the agenda or an enemy is `c-doom-control`.

Doom play: places doom on your own side or on an enemy for a benefit, cleans it up, moves it, or plays off of it ([Marie Lambeau](/card/05006), [Amina Zidane](/card/09011)). Stalling the agenda or removing doom from it or from an enemy is `c-doom-control`, not this.

### c-treachery-handling

Answers treacheries / encounter effects: cancel a revelation or effect, discard or blank a treachery, skip or replace drawing encounter cards ([On the Hunt](/card/03263)), discard one from the encounter deck before it is drawn ([Scroll of the Pharaohs](/card/60279)), take another investigator's or hand yours over, ignore what it would make you do, or get through its test.

Answers treacheries and encounter effects: cancels, discards, blanks, skips or replaces the draw ([On the Hunt](/card/03263)), discards one from the encounter deck before it is drawn ([Scroll of the Pharaohs](/card/60279)), takes another investigator's or hands yours over, ignores part of it, or helps with its test. A reward for having passed its test ([Holy Rosary](/card/01059)) is not.

### c-encounter-deck

Draws, looks at, searches, or discards from the encounter deck.

Draws, looks at, reveals, searches or discards cards of the encounter deck.

## doom

Doom: placing it, removing it, moving it, stalling the agenda, or caring how much there is.

### doom-add

Adds doom, as an effect or as a cost, on itself, another card you control, an enemy or the agenda (e.g. [Arcane Initiate](/card/01063), [Blood Pact](/card/07158)).

Every card that puts doom somewhere. `target` says where: "self" is the card itself ([Arcane Initiate](/card/01063)'s "Place 1 doom on it", and every card paying doom as a cost, [Blood Pact](/card/07158), [Ceremonial Sickle](/card/09082)), "own-card" another card you control ([Word of Woe](/card/09012), [Amina Zidane](/card/09011), [Marie Lambeau](/card/05006)), "enemy" an enemy ([Whispers of Doom](/card/11072), [String of Curses](/card/09088)), "agenda" the current agenda ([Fickle Fortune](/card/09118)). Doom paid as a cost has `cost-add-doom-self` too. Doom on your cards or an enemy is in `c-doom-play`.
### doom-check

Only works, scales, or triggers when there is doom on your cards or doom is placed on one (e.g. [Prophesy](/card/05034), [Blood of Thoth](/card/11065)).

### doom-remove

Removes doom from a card: your own, an enemy, the agenda or any card in play (e.g. [Moonlight Ritual](/card/02267)).

Takes doom off. `from` says where: "own-card" is the cleanup side of playing with doom (the [Ceremonial Sickle](/card/09082)'s own doom, [Moonlight Ritual](/card/02267)), "enemy" an enemy's ([Vamp](/card/10074)), "agenda" the current agenda's ([Burn After Reading](/card/08076)), "any-card" whichever card in play ([Hallow](/card/07301)). Doom cancelled as it is placed is `doom-cancel` ([Fortune or Fate](/card/05237)).

### doom-prevent-advance

The agenda cannot advance by reaching its doom threshold (e.g. [Mystifying Song](/card/05018)).

"The agenda cannot advance by reaching its doom threshold" ([Mystifying Song](/card/05018)). Doom that cannot be placed is `doom-cannot-be-placed` (Handcuffs), doom that does not count is `doom-not-counted` ([Elle Rubash](/card/09092)), doom cancelled as it is placed is `doom-cancel` ([Fortune or Fate](/card/05237)).

### doom-move

Moves doom from one card to another, rather than removing it or placing new doom (e.g. [Sin-Eater](/card/09094)).

Relocate doom from one card to another place it still counts: between two cards at your location ([Amina Zidane](/card/09011)'s elder sign), or from an asset onto itself ([Sin-Eater](/card/09094)). Not removal (`doom-remove` returns the token to the pool) and not placement from the pool (`doom-add` / `cost-add-doom-self`).

### doom-cannot-be-placed

Doom cannot be placed on a card, such as an attached enemy (e.g. [Handcuffs](/card/04265)).

"Doom cannot be placed on" a card ([Handcuffs](/card/04265): the attached enemy). `target` says where, as `doom-add`.

### doom-cancel

Cancels doom as it is placed, on any scenario card or on an enemy (e.g. [Fortune or Fate](/card/05237)).

Cancel doom as it is placed, in the word cancel. `target` says on what: "scenario-card" any scenario card, the agenda among them ([Fortune or Fate](/card/05237)), "enemy" an enemy ([Tidal Memento](/card/90038)). It is in the cancel compounds too (`c-cancel-effect`).

### doom-not-counted

Doom on a card does not count towards the agenda's doom threshold (e.g. [Elle Rubash](/card/09092)).

Doom on a card "does not count towards the agenda's doom threshold" ([Elle Rubash](/card/09092): 1 on each attached asset).

## encounter

Encounter cards: handing yours to another investigator, or blanking an enemy or treachery.

### encounter-offload

Another investigator resolves an encounter card you would have drawn (e.g. ["You handle this one!"](/card/04028)).

A different investigator resolves an encounter card you would have: pushing yours away (["You handle this one!"](/card/04028)) or choosing recipients for a batch ([First Watch](/card/06110)'s distribution). The opposite direction, taking another's card onto yourself, is `tank-redirect-encounter` (a card can have both, like [First Watch](/card/06110)).

### encounter-blank-text

Treat an enemy's or treachery's text box as blank, removing its abilities and keywords but not its traits (e.g. [Mind Wipe](/card/01068)).

Blank an encounter card's text box (it loses all abilities and keywords; traits remain): an enemy ([Mind Wipe](/card/01068)) or a treachery ([Orphic Theory](/card/09051)). The hard version of ignoring a single keyword (`enemy-ignore-keyword`).
