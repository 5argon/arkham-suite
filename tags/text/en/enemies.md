# Enemies and fighting

Fighting, evading and engaging enemies, and stopping what they do.

## Compounds

### c-pvp

Hurts other investigators with its own effect: a blast that hits everyone at a location, or a heal that can hurt instead (e.g. [Dynamite Blast](/card/01524), [Medical Texts](/card/01535)).

Damage or horror that its effect deals to other investigators, as well as to you ([Dynamite Blast](/card/01524), ["Devil"](/card/10119), [Medical Texts](/card/01535)). Not a failed attack that hits the investigator engaged with the enemy ([Shotgun](/card/01529), `damage-instead-fail-range`), nor only your own investigator (`self`).

### c-acts-on-enemy

Does nothing without an enemy there: fights, evades or engages one, or damages, moves, exhausts, defeats or attaches to one (e.g. [Backstab](/card/01051), [Elusive](/card/01050)). Not one that only names enemies (Barricade).

Does nothing without an enemy there: it fights, evades or engages one (bold or not), damages, moves, exhausts, defeats, readies or attaches to one, reads its values, or helps the next fight ([Snipe](/card/08087)). Naming an enemy is not enough: Barricade keeps them out, [Custom Ammunition](/card/04193) adds damage against a trait.

### c-efficient-damage

Deals more damage per attack: +damage riders, extra attacks, damage that scales with how much you succeed by, or carrying an attack's damage to another enemy.

More damage from an attack: bonus damage, another attack, damage by the margin (the Shotguns), or this attack's damage on another enemy ([Oops!](/card/02113)). Damage without an attack is `c-automatic-damage`.

### c-automatic-damage

Deals damage without an attack of its own: without a test, or an attack's damage sent elsewhere. Not damage added to an attack.

Automatic damage, as players call it: damage dealt without an attack of the card's own, without a test, or an attack's damage sent elsewhere ([Nathaniel Cho](/card/60101)'s events beside his Fights). Not damage added to an attack ([Vicious Blow](/card/01025), [Custom Ammunition](/card/04193)): that damage is the attack's.

### c-multi-enemy

Deals with multiple enemies at once: area damage, mass evade, mass disengage, or mass engage ([Dynamite Blast](/card/01024), [Elusive](/card/01050), [Cat Burglar](/card/01055)).

Area damage, and evading, disengaging from or engaging several at once ([Dynamite Blast](/card/01024), [Elusive](/card/01050), [Cat Burglar](/card/01055)).

### c-off-stat-combat

Fight with a stat other than combat, or evade with one other than agility: use it instead, or add it on top ([Mind over Matter](/card/01036), [Spectral Razor](/card/06201)).

Fights without [combat] or evades without [agility], or adds another skill ([Mind over Matter](/card/01036), [Spectral Razor](/card/06201)).

### c-fight

The fight mechanic: Fight actions, boosts and other skills for an attack, making fights easier, and extra attacks (e.g. [Machete](/card/01520)). Extra damage is `c-efficient-damage`.

Fights with an action, more easily or with another skill, or twice in one ([Machete](/card/01520), [Flurry of Blows](/card/10037)). A combat boost in general is `c-combat-boost`, and extra damage is `c-efficient-damage`.

### c-evade

The evade mechanic: Evade actions, automatic evade, mass evade, making evade easier, and disengaging. Rewards for having evaded are `c-evade-payoff`.

Evades with an action, automatically, several at once or more easily, or disengages ([Elusive](/card/01050), [Stealth](/card/03028)). Rewards for having evaded are `c-evade-payoff`.

### c-evade-payoff

Rewarded for evading in general: a trigger after you evade ([Pickpocketing](/card/01046)). Cards that do the evading are `c-evade`.

Rewards evading in general, with a trigger after evading ([Pickpocketing](/card/01046)). Cards that do the evading are `c-evade`.

### c-evade-consequence

Automatically evades an enemy as a skill test's result (e.g. [Cheap Shot](/card/03194), [Breaking and Entering](/card/07114)): it counts for "after you evade" ([Rita Young](/card/05005)), not for "after you successfully evade" ([Sticky Fingers](/card/12048)).

Evade Consequence: an enemy automatically evaded as a skill test's result, in ST.7 ([Cheap Shot](/card/03194) after an attack, [Breaking and Entering](/card/07114) after an investigation, [Stunning Blow](/card/04112)). It counts as evading for "after you evade" ([Rita Young](/card/05005), [Covert Ops](/card/12008)), not as a successful evasion ([Sticky Fingers](/card/12048)). An automatic evade with no test ([Stray Cat](/card/01076)) is not one.

### c-engagement

Revolves around enemy engagement: pulling enemies to you, triggering off engaging, or caring about being engaged with exactly one ([Taunt](/card/02017), [Machete](/card/01020)).

Pulls enemies to you ([Taunt](/card/02017)), reacts to engaging ([Zoey's Cross](/card/02006)), or wants exactly one enemy engaged ([Machete](/card/01020)).

### c-enemy-control

Deals with an enemy without damaging or evading it: discards or defeats it outright, shuffles it back, pushes it away, stops it from attacking, engaging, moving or readying, exhausts it, or blanks its text ([Bait and Switch](/card/02034), [Mind Wipe](/card/01068)).

Gets rid of it or pushes it away ([Bait and Switch](/card/02034), [Warning Shot](/card/05229)), or puts a lasting negative effect on it: it can't attack, move or ready, gains aloof ([Hiding Spot](/card/03038)), has to exhaust, or is blanked ([Mind Wipe](/card/01068)). Ignoring one of its keywords is `enemy-ignore-keyword`.

### c-attack-mitigation

Stops an enemy attack from landing on you: cancels, "cannot attack you", redirecting the damage to another enemy.

### c-thorns

Hurts an enemy back for attacking: damage to the attacker, or an attack aimed at it ([Guard Dog](/card/01021), [Counterpunch](/card/60112)).

Damage to the attacker ([Guard Dog](/card/01021), [Daniela Reyes](/card/08001), [Hypnotic Gaze](/card/02153)) or an attack aimed at it ([Counterpunch](/card/60112), [Survival Knife](/card/04017), [Service Revolver](/card/60158)). Any other payoff for being attacked is not ([Blood Will Have Blood](/card/08079)'s draw, [Lesson Learned](/card/12022)'s clue).

## enemy

Enemies: engaging them, restricting or hindering them, getting rid of them, and using their printed values.

### enemy-does-not-ready

Keeps an enemy from readying, so it stays exhausted through the next upkeep phase or while the card is attached (e.g. [Slip Away](/card/04232)).

### enemy-cannot-*

Keeps an enemy from doing something.

### enemy-cannot-move-into-location

Non-Elite enemies cannot move into the attached location, walling it off from enemy movement (e.g. [Barricade](/card/01038)).

### enemy-cannot-attack

The attached enemy cannot attack anyone while the card stays on it (e.g. [Abyssal Rot](/card/10086)).

"Attached enemy cannot attack".

### enemy-cannot-move

The attached enemy cannot move, pinning it where it is (e.g. [Virescent Rot](/card/10090)); keeping enemies out of a location is `enemy-cannot-move-into-location`.

"Attached enemy cannot move". Keeping enemies out of a location is `enemy-cannot-move-into-location`.

### enemy-exhaust

Exhausts an enemy, so it won't attack or engage until it readies (e.g. [Snare Trap](/card/03199)).

Forces an enemy to exhaust.

### enemy-non-elite-only

Only works against non-Elite enemies; an Elite enemy is unaffected (e.g. [Disc of Itzamna](/card/60207)). A weaker version against Elites is `enemy-elite-reduced-effect`.

### enemy-elite-reduced-effect

Still works on an Elite enemy, but gives a weaker result against it than against a non-Elite (e.g. [Spectral Razor](/card/06201)).

### enemy-engage-*

Engages or disengages an enemy, or asks who it is engaged with.

### enemy-engage-effect

Causes one or more enemies to become engaged through a card effect rather than the basic engage action (e.g. [Taunt](/card/02017)).

An ability makes an enemy engage someone, not the [Engage] basic action ([Taunt](/card/02017), Get over here!, [Heroic Rescue](/card/03106), [On the Hunt](/card/03263)). The with-you, with-you-multiple and with-another tags say who and how many.

### enemy-engage-none

Only works while you are not engaged with any enemies (e.g. [Pathfinder](/card/02108)).

### enemy-engage-not-with-you

The effect targets, or gets a bonus against, an enemy that is not engaged with you (e.g. [Springfield M1903](/card/02226)).

### enemy-engage-with-another

The effect targets, or changes when used against, an enemy engaged with another investigator (e.g. [Blackjack](/card/02016)).

### enemy-engage-with-you

Forces an enemy to engage you, pulling it off a teammate or onto you to tank it (e.g. [Heroic Rescue](/card/03106)). Effects on enemies already engaged with you are `enemy-engage-target-engaged`.

Forces an enemy to engage you ([Taunt](/card/02017), [Heroic Rescue](/card/03106), [On the Hunt](/card/03263), ["Get over here!"](/card/60114)). Working on one already engaged with you is engage-target-engaged.

### enemy-engage-target-engaged

The effect targets, or scales with, enemies already engaged with you (e.g. [Mano a Mano](/card/03229)).

Works on "an enemy engaged with you" ([Flamethrower](/card/04305), [Mano a Mano](/card/03229), [Oops!](/card/02113)). It makes none engage, so it is not in `c-engagement`.

### enemy-engage-disengage

Disengages you from enemies, or an enemy from everyone, usually as part of an escape; some versions leave the enemy ready (e.g. [Elusive](/card/01050)).

Disengages an enemy, or you from each enemy engaged with you. `withoutExhaust`: the enemy stays ready ([Stealth](/card/03028)).

### enemy-engage-stay

An enemy stays engaged with you where it would disengage (e.g. [String Along](/card/11052)).

An enemy stays engaged where it would disengage: "do not disengage from that enemy" ([String Along](/card/11052), [Stall for Time](/card/10114)).

### enemy-evade-multiple

Evades several or all enemies at once, such as each enemy engaged with you or at your location (e.g. [Cunning Distraction](/card/01078)).

Evades each enemy engaged with you or at your location.

### enemy-engage-with-you-multiple

Engages several or all enemies at your location with you at once, pulling the whole fight onto you (e.g. [Taunt](/card/02017)).

Engages several enemies at your location at once.

### enemy-mitigation-*

Gets rid of the enemy, whatever its health.

### enemy-mitigation-discard

Discards an enemy outright, removing it from play without defeating it (e.g. [Disc of Itzamna](/card/01041)).

### enemy-mitigation-defeat

Defeats an enemy outright regardless of its remaining health, with no test, a special test, or a successful attack (e.g. [Monster Slayer](/card/02300)).

Defeat an enemy outright, regardless of its remaining health: with no test (["I'll see you in hell!"](/card/03189)), after a special test ([Waylay](/card/03237), [Whispers of Doom](/card/11072)), or as the payoff of a successful attack ([Monster Slayer](/card/02300)).

### enemy-mitigation-back-to-encounter-deck

Shuffles an enemy back into the encounter deck, or places it on the top or bottom, getting rid of it for now (e.g. [Close Call](/card/01083)).

### enemy-trait-restriction

Only works on enemies with a specific printed trait, such as Monster or Humanoid (e.g. [Handcuffs](/card/04265)).

Only enemies of a printed trait (Monster, Humanoid, ...). Weakness (`enemy-non-weakness-only`) and Elite (`enemy-non-elite-only`, `enemy-elite-reduced-effect`) are not traits.

### enemy-non-weakness-only

Only works on non-weakness enemies; a weakness enemy cannot be chosen (e.g. [Close Call](/card/01083)).

Only non-weakness enemies. Weakness is not a trait, so it is not `enemy-trait-restriction`.

### enemy-target-exhausted

Only works on, or gets a bonus against, an exhausted enemy, so it pairs well with evading first (e.g. [Sneak Attack](/card/01052)).

Only an exhausted enemy, or better against one ([Sneak Attack](/card/01052)).

### enemy-ignore-keyword

Ignores or removes a specific enemy keyword such as aloof, retaliate, alert or elusive, without blanking the enemy (e.g. [.45 Automatic](/card/03190)).

Ignores one keyword of an enemy ([.45 Automatic (2)](/card/03190) ignores Retaliate). Blanking the whole card is `encounter-blank-text`.

### enemy-target-attacking

A counterattack: your attack targets the enemy that attacked you (e.g. [Counterpunch](/card/60112)).

An attack of yours targets the enemy that attacked you: the counterattack ("This attack targets the attacking enemy": [Counterpunch](/card/60112), [Survival Knife](/card/04017), [Service Revolver](/card/60158)). Dealing damage to the attacker is `damage-to-attacking-enemy`; both are in `c-thorns`.

### enemy-value-*

Uses or lowers a number printed on the enemy.

### enemy-value-damage

Uses an enemy's damage value as a number, redirecting its attack's damage or setting a difficulty or reward (e.g. [Aquinnah](/card/01082)).

### enemy-value-evade

Uses an enemy's evade value as a number, such as a test's difficulty or a cost (e.g. [Waylay](/card/03237)).

### enemy-value-evade-reduction

Lowers an enemy's evade value, making it easier to evade (e.g. [Stealth](/card/03028)).

### enemy-value-fight

Uses an enemy's fight value as a number, usually as the difficulty of a test (e.g. [Expose Weakness](/card/02228)).

### enemy-value-fight-reduction

Lowers an enemy's fight value, making it easier to hit (e.g. [Improvised Weapon](/card/04033)).

### enemy-value-health-reduction

Lowers an enemy's health, so less damage is needed to defeat it (e.g. [Wither](/card/05321), level 4).

Reduces an enemy's printed health ("attacked enemy gets -1 health", [Wither (4)](/card/05321)).

### enemy-value-horror

Uses an enemy's horror value as a number, such as healing, a test's difficulty or a reward (e.g. [Hand of Fate](/card/07020)).

### enemy-value-remaining-health

Cares about damage on an enemy or its remaining health, as a finisher that needs it low or a bonus that scales with it (e.g. [Garrote Wire](/card/06280)).

Depends on the damage on an enemy or its remaining health: at an amount ([Garrote Wire](/card/06280), "exact" and 1), or scaling, without arguments ([Followed](/card/06114)).

### enemy-value-health

Uses an enemy's printed health as a number, such as a reward for defeating it or a test's difficulty (e.g. [Ancestral Token](/card/10019)).

Uses an enemy's printed health as a number ([Ancestral Token](/card/10019), [Blackmail File](/card/10064)).

## damage

Dealing damage: extra damage, spreading it, redirecting it, or dealing it to investigators.

"Deal N damage to an enemy", in those words, not an attack's damage. Whether a test comes first is not part of the tag: `c-testless` works that out from the card's other tags.

### damage-plus

An attack or other damage effect deals extra damage (e.g. [.45 Automatic](/card/01016)).

Deals more damage. `attack: "any"` when it adds to an attack (or other damage) that is not the card's own ([Vicious Blow](/card/01025), [Marksmanship](/card/04104), [Enchant Weapon](/card/07261), [Hunter's Mark](/card/11026): and can go with any weapon.

### damage-instead-range

Instead of standard damage, the attack deals damage equal to how much you succeed by, within a minimum and maximum (e.g. [Shotgun](/card/01029)).

### damage-instead-fail-range

If the attack fails and would hit another investigator, it deals damage equal to how much you failed by, within set limits (e.g. [Shotgun](/card/01029)).

### damage-to-*

Deals damage outside an attack. The end of the name says to whom.

### damage-to-investigator

Deals damage to an investigator, yourself or others, as an effect or penalty (e.g. [Dynamite Blast](/card/01024)).

### damage-redirect-attack

Turns an enemy's attack damage onto another enemy instead of you (e.g. [Aquinnah](/card/01082)); redirecting your own attack is `damage-redirect-own-attack`.

Turns an attacking enemy's damage onto a different enemy ("deal this attack's damage to a different enemy", [Aquinnah](/card/01082)). Your own attack's is `damage-redirect-own-attack`.

### damage-spread

Divide damage as you choose among several enemies at once (e.g. [Flamethrower](/card/04305)).

Damage assigned among several enemies ([Flamethrower](/card/04305): "assign up to 4 damage among enemies engaged with you"). `value` is the total.

### damage-redirect-own-attack

Moves your own attack's damage onto a different enemy (e.g. [Oops!](/card/02113)); an enemy's attack turned on another enemy is `damage-redirect-attack`.

Turns your own attack's damage onto a different enemy ([Oops!](/card/02113), [.45 Thompson (5)](/card/05187)). An enemy's attack is `damage-redirect-attack` (Aquinnah).

### damage-to-enemy-your-location

Deal damage to an enemy at your location (e.g. [Beat Cop](/card/01018)).

Deal damage to an enemy at your location ([Beat Cop](/card/01018)). Pairs with `location-your-enemy`.

### damage-to-each-enemy

Deal damage to each enemy at a location, or to several at once (e.g. [Dynamite Blast](/card/01024)).

Deal damage to each enemy at a location, or to several at once ([Dynamite Blast](/card/01024), [Stir the Pot](/card/10073)).

### damage-to-enemy-connecting-location

Deal damage to an enemy at a connecting location or farther away (e.g. [Dynamite Blast](/card/01024)).

Deal damage to an enemy at a connecting location or farther away ([Dynamite Blast](/card/01024), [Long Shot](/card/10116)).

### damage-to-attacking-enemy

Deal damage to an enemy that attacks (e.g. [Guard Dog](/card/01021)).

Deal damage to the attacking enemy ([Guard Dog](/card/01021)). A card responding to an attack takes this one even when it engages the attacker first ([Heroic Rescue](/card/03106), [Hypnotic Gaze](/card/02153)).

### damage-to-evaded-enemy

Deal damage to the enemy you just evaded (e.g. [Blinding Light](/card/01066)).

Deal damage to the enemy you just evaded, only that one ([Blinding Light](/card/01066)).

### damage-to-engaged-enemy

Deal damage to one enemy engaged with you, often one that just engaged you (e.g. [Zoey's Cross](/card/02006)).

Deal damage to an enemy engaged with you outside an attack: the one that just engaged you ([Zoey's Cross](/card/02006)) or one you engage ([Taunt (3)](/card/60130), [Mano a Mano](/card/03229)). Each enemy at your location is `damage-to-each-enemy`.

## horror

Dealing horror to investigators.

### horror-to-investigator

Deals horror to an investigator, yourself or others, as an effect (e.g. [Scroll of the Pharaohs](/card/60259)).

The horror twin of `damage-to-investigator`: "Deal 1 horror to an investigator ... at your location" ([Scroll of the Pharaohs](/card/60259)), you included.
