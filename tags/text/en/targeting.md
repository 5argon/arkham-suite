# Targeting

Who or what an effect can be used on, and where: a valid target, as the rulebook calls it (1.142).

## target

What an effect can target: an enemy, an investigator or an Ally, where they are, and which ones it can't.

### target-*-your-location

Reaches someone at your location.

### target-enemy-*

Which enemy an effect can target: where it is, what it is engaged with, or what it is.

### target-enemy-your-location

The effect targets an enemy at your location, whether or not it is engaged with you (e.g. [Beat Cop](/card/01018)).

### target-enemy-connecting-location

The effect targets an enemy at a connecting location, such as attacking, evading or pulling it from afar (e.g. [Marksmanship](/card/04104)).

Works on an enemy at a connecting location. Moving one to a connecting location is a move-* tag.

### target-enemy-engaged-with-you

The effect targets, or scales with, enemies already engaged with you (e.g. [Mano a Mano](/card/03229)).

Works on "an enemy engaged with you" ([Flamethrower](/card/04305), [Mano a Mano](/card/03229), [Oops!](/card/02113)). It makes none engage, so it is not in `c-engagement`.

### target-enemy-engaged-with-another

The effect targets, or changes when used against, an enemy engaged with another investigator (e.g. [Blackjack](/card/02016)).

### target-enemy-not-engaged-with-you

The effect targets, or gets a bonus against, an enemy that is not engaged with you (e.g. [Springfield M1903](/card/02226)).

### target-enemy-exhausted

Only works on, or gets a bonus against, an exhausted enemy, so it pairs well with evading first (e.g. [Sneak Attack](/card/01052)).

Only an exhausted enemy, or better against one ([Sneak Attack](/card/01052)).

### target-enemy-attacking

A counterattack: your attack targets the enemy that attacked you (e.g. [Counterpunch](/card/60112)).

An attack of yours targets the enemy that attacked you: the counterattack ("This attack targets the attacking enemy": [Counterpunch](/card/60112), [Survival Knife](/card/04017), [Service Revolver](/card/60158)). Dealing damage to the attacker is `damage-to-attacking-enemy`; both are in `c-thorns`.

### target-enemy-non-elite

Only works against non-Elite enemies; an Elite enemy is unaffected (e.g. [Disc of Itzamna](/card/60207)). A weaker version against Elites is `target-enemy-elite-weaker`.

### target-enemy-elite-weaker

Still works on an Elite enemy, but gives a weaker result against it than against a non-Elite (e.g. [Spectral Razor](/card/06201)).

### target-enemy-non-weakness

Only works on non-weakness enemies; a weakness enemy cannot be chosen (e.g. [Close Call](/card/01083)).

Only non-weakness enemies. Weakness is not a trait, so it is not `target-enemy-trait`.

### target-enemy-trait

Only works on enemies with a specific printed trait, such as Monster or Humanoid (e.g. [Handcuffs](/card/04265)).

Only enemies of a printed trait (Monster, Humanoid, ...). Weakness (`target-enemy-non-weakness`) and Elite (`target-enemy-non-elite`, `target-enemy-elite-weaker`) are not traits.

### target-investigator-your-location

The effect targets or helps an investigator at your location (e.g. [First Aid](/card/01019)). One at any location is `target-investigator-any-location`.

Often a multiplayer support card.

### target-investigator-connecting-location

The effect targets an investigator at a connecting location, reaching beyond your own location (e.g. [Guardian Angel](/card/07006)).

Works on an investigator at a connecting location. Moving one there is move-investigator-*.

### target-investigator-*

Where an investigator can be for an effect to target them.

### target-investigator-any-location

The effect reaches an investigator at any location, wherever they are (e.g. [Ward of Protection](/card/03270)).

An investigator at your location is `target-investigator-your-location`, and one at a connecting location is `target-investigator-connecting-location`.

### target-ally-your-location

The effect targets an Ally asset at your location, yours or another investigator's (e.g. [Inspiring Presence](/card/03228)).

Any ally at your location, not only yours.
