# Healing and protection

Healing damage and horror, taking hits for others, and canceling or ignoring bad things.

## Compounds

### c-support

Helps other investigators, not just yourself: healing them, sharing draws and searches, or making their cards better.

Helps other investigators: drawing, searching, healing, moving them, giving them resources, actions or assets, committing to their tests, taking hits for them. An asset given ([Untimely Transaction](/card/08051)), attached to theirs ([Enchant Weapon](/card/07261)) or left at a location for anyone there to take ([Pitchfork](/card/10110)) counts. Healing only your own cards ("an Ally asset you control", [Extra Rations](/card/60570)) is not.


### c-support-remote

Helps another investigator who isn't at your location.

The `c-support` cards that reach a connecting location ([Heroic Rescue](/card/03106), [Guardian Angel](/card/07006)) or any location ([Ward of Protection](/card/03270), [First Watch](/card/06110), [Scroll of Secrets](/card/05116)). Most support helps only investigators at your location, including every card committed to another investigator's test.

### c-multiplayer

Does more with other investigators in the game, whether it helps them or draws on them.

Every `c-support` card, and the ones that need teammates without helping them: playing or committing their cards ([A Chance Encounter](/card/02270), [Copycat](/card/60330)), handing them your encounter card (["You handle this one!"](/card/04028)), moving resources between you (["I'll Pay You Back!"](/card/10072)), or attacking an enemy engaged with one of them ([Blackjack](/card/02016)). Hurting them ([Dynamite Blast](/card/01524)) is `c-pvp`, which teammates make worse.
### c-heal-damage

Removes damage: from you, another investigator, an ally/asset, or this card ([Vincent Lee](/card/09004)).

From you, another investigator, an asset or this card ([Vincent Lee](/card/09004)).

### c-heal-horror

Removes horror: from you, another investigator, an ally/asset, or this card (e.g. [Peter Sylvestre](/card/02033)).

From you, another investigator, an asset or this card. Paying off a heal ([Private Practice](/card/60257)) is `timing-after-heal-horror`.

### c-heal-ally

Heals an ally asset (damage or horror), keeping your allies alive ([First Aid](/card/03230), [Emergency Aid](/card/02105)).

[First Aid](/card/03230), [Emergency Aid](/card/02105), [Inspiring Presence](/card/03228).

### c-critical

Better the more hurt you are: with little health or sanity left, or scaling with the damage or horror on you (e.g. [Desperate Search](/card/03117), [Fight or Flight](/card/03155)).

Critical counts both ways to be defeated, by damage or by horror: a card with little health or sanity left ([Desperate Search](/card/03117), [Sacrificial Doll](/card/60458)), or one that scales with the damage or horror on you ([Fight or Flight](/card/03155), [Rough](/card/60572)).

### c-tank

Take hits for the team: redirect attacks, encounter cards, or damage/horror onto yourself, or move a teammate's damage onto your cards.

Takes attacks, encounter cards, damage or horror meant for others. A card that only moves what hits you to your own cards ([Tommy Muldoon](/card/06001)) has a `tank-` tag and isn't in this.

### c-cancel-effect

Cancels a card or game effect other than a chaos token: an attack, damage, horror, a revelation and more ([Diana Stanley](/card/05004)).

Cancels a card or game effect, in those words: every `cancel-*` tag but chaos tokens, which are `cancel-chaos` ([Diana Stanley](/card/05004)). Ignoring is `c-ignore-effect`.

### c-ignore-effect

Ignores a card or game effect other than a chaos token: part of an effect, a keyword, what a location triggers, or attacks of opportunity ([Diana Stanley](/card/05004)).

Ignores a card or game effect, in those words: an aspect of an effect, a keyword, what a location triggers, attacks of opportunity ([Diana Stanley](/card/05004)). Chaos tokens are Ignore Token; ignoring a cost is not ignoring an effect.

## heal

Healing damage or horror: from you, another investigator, an ally, or the card itself.

### heal-damage-*

Heals damage. The end of the name says from whom.

### heal-damage-you

Heals damage from your own investigator (e.g. [Second Wind](/card/04149)).

### heal-damage-investigator

Heals damage from an investigator you choose, including other players (e.g. [Emergency Aid](/card/02105)).

### heal-damage-ally

Heals damage from an Ally or other asset, keeping it in play longer (e.g. [Inspiring Presence](/card/03228)).

### heal-damage-self

This card heals damage from itself, restoring its own soak over time (e.g. [Jessica Hyde](/card/06118)).

Heals damage from itself, so it is not in `c-support`. From you is `heal-damage-you`, from any ally asset `heal-damage-ally`.

### heal-horror-*

Heals horror. The end of the name says from whom.

### heal-horror-you

Heals horror from your own investigator (e.g. [Moment of Respite](/card/02273)).

### heal-horror-investigator

Heals horror from an investigator you choose, including other players (e.g. [Liquid Courage](/card/02024)).

### heal-horror-ally

Heals horror from an Ally or other asset, keeping it in play longer (e.g. [Inspiring Presence](/card/03228)).

### heal-horror-self

This card heals horror from itself, restoring its own soak over time (e.g. [Peter Sylvestre](/card/02033)).

Heals horror from itself ([Peter Sylvestre](/card/02033)), so it is not in `c-support`. From you is `heal-horror-you`, from any ally asset `heal-horror-ally`.

## deal

Dealing damage or horror to investigators, yourself or others: the other side of healing.

### deal-damage-investigator

Deals damage to an investigator, yourself or others, as an effect or penalty (e.g. [Dynamite Blast](/card/01024)).

### deal-horror-investigator

Deals horror to an investigator, yourself or others, as an effect (e.g. [Scroll of the Pharaohs](/card/60259)).

The horror twin of `deal-damage-investigator`: "Deal 1 horror to an investigator ... at your location" ([Scroll of the Pharaohs](/card/60259)), you included.

## buff

Lasting benefits on you or your assets: enemies cannot attack or engage you, or extra health and sanity.

### buff-asset-health

Raises the health of your assets, so they can soak more damage (e.g. [Trusted](/card/04019)).

Raises the max health (durability) of your assets (e.g. "each asset you control with health gets +1 health"). Distinct from heal, which restores but does not raise the maximum.

### buff-asset-sanity

Raises the sanity of your assets, so they can soak more horror (e.g. [Trusted](/card/04019)).

Sanity counterpart of `buff-asset-health`: raises the max sanity of your assets.

### buff-cannot-attack-you

Enemies cannot attack you for a while, usually until the end of the round (e.g. [On the Lam](/card/01010)).

### buff-cannot-engage-you

Enemies cannot engage you for a while, letting you move past them freely (e.g. [Stealth](/card/03028)).

"Enemies cannot engage you" ([Stealth](/card/03028)). It is on you, like `buff-cannot-attack-you`, not on one enemy.

### buff-investigator-health

Raises your investigator's maximum health (e.g. [Five of Pentacles](/card/05039)).

Raises your own maximum health ("You get +1 health", [Five of Pentacles](/card/05039)). An asset's is `buff-asset-health`. Restoring health is `heal-*`.

### buff-investigator-sanity

Raises your investigator's maximum sanity (e.g. [Five of Pentacles](/card/05039)).

The same for sanity ([Five of Pentacles](/card/05039), [Hawk-Eye Folding Camera](/card/05154)).

## tank

Protecting teammates: taking their attacks, encounter cards, or damage and horror onto yourself or your cards.

### tank-redirect-attack

An enemy attacking another investigator resolves its attack against you instead (e.g. [Heroic Rescue](/card/03106)).

Resolve an enemy attack against you instead of another investigator.

### tank-redirect-encounter

Draw or resolve an encounter card in place of another investigator (e.g. ["Let me handle this!"](/card/03022)).

Take another investigator's encounter card instead of them.

### tank-redirect-damage-horror

Lets you or your cards take damage or horror dealt to other investigators (e.g. [True Grit](/card/03021)); taking the whole enemy attack instead is `tank-redirect-attack`.

Accept damage/horror dealt to others (e.g. at your location) onto yourself.

### tank-move-damage-horror

Moves damage or horror already on player cards onto other player cards, rather than healing it (e.g. [Solemn Vow](/card/06020)).

Moves damage or horror that is already on cards. Taking what is dealt is `tank-redirect-*`, removing it `heal-*`. `scope`: "cross-investigator" between two investigators' cards ([Solemn Vow](/card/06020)), "self" within your own ([Tommy Muldoon](/card/06001), ["Devil"](/card/10119)), "offload" from you onto others' cards ([Wrong Place, Right Time](/card/10115)). Only "cross-investigator" protects others, so only that is in ProtectorTank and Support.

## cancel

Cancelling things before they happen, in those words: attacks, damage, horror, treacheries, chaos tokens, and more.

Cancelling, in those words. Ignoring an aspect of an effect is `ignore-*` ([Deny Existence](/card/05032)).

### cancel-attack

Cancel an enemy attack, including attacks of opportunity (e.g. [Dodge](/card/01023)).

### cancel-chaos

Cancel a revealed chaos token, or the card effect it triggers, often returning it to the bag and revealing a new one (e.g. [Counterspell](/card/04110)).

Cancel a chaos token, in those words. Ignoring one is `chaos-ignore-*`, and revealing several to choose which to resolve is `chaos-reveal-more` with `choose`.

### cancel-damage

Cancel damage as it is dealt or assigned, so it is never placed (e.g. [Armor of Ardennes](/card/03305)).

### cancel-encounter-draw

Cancel the drawing of an encounter card and draw a different one instead (e.g. [Dr. William T. Maleson](/card/02302)); cancelling a drawn card's effects is `cancel-encounter-effect`.

### cancel-encounter-effect

Cancel all effects of a drawn encounter card, not only a treachery's revelation (e.g. [Dark Insight](/card/05014)).

With `others`, the card can be another investigator's ([Dark Insight](/card/05014), [Foresight](/card/08064)), which makes it support.

### cancel-horror

Cancel horror as it is dealt or assigned, so it is never placed (e.g. [Devil's Luck](/card/03157)).

### cancel-revelation

Cancel the revelation effect of a treachery as it is drawn (e.g. [Forewarned](/card/03150)).

With `others`, the treachery can be another investigator's: one at your location ([A Test of Will](/card/03156), [Ward of Radiance](/card/07031)) or any investigator (["Fool me once..."](/card/06156)), which makes it support.

### cancel-failed-test-effects

Cancel all effects of a failed skill test (e.g. [Neither Rain nor Snow](/card/60502)).

Cancel all effects/consequences of a (failed) skill test (e.g. [Neither Rain nor Snow](/card/60502)).

### cancel-weakness-draw

Cancel a weakness as it is drawn (e.g. [Ikiaq](/card/07267)). Sending it back without resolving it is `ignore-weakness-draw`.

Cancel a drawn weakness's effects (e.g. [Ikiaq](/card/07267)). Not resolving it ([All In](/card/04309)) is `ignore-weakness-draw`.

### cancel-doom

Cancels doom as it is placed, on any scenario card or on an enemy (e.g. [Fortune or Fate](/card/05237)).

Cancel doom as it is placed. `target` says on what: "scenario-card" any scenario card, the agenda among them ([Fortune or Fate](/card/05237)), "enemy" an enemy ([Tidal Memento](/card/90038)).

### cancel-own-effect

Cancels an effect of one of your own cards, such as what a symbol would trigger (e.g. [Eldritch Inspiration](/card/05033)).

Cancel an effect of one of your own cards: [Eldritch Inspiration](/card/05033) cancelling what a symbol on a Mystic card would trigger. The token itself still counts, so it is not `cancel-chaos`.

## ignore

Ignoring part of an effect, in those words, so it resolves without that part for you (e.g. [Deny Existence](/card/05032)).

You ignore an aspect of an effect, in those words: it still resolves, without that part for you ([Deny Existence](/card/05032)). A drawn weakness sent back without resolving is lightly made the same ([All In](/card/04309)). Cancelling is `cancel-*`; [Diana Stanley](/card/05004) takes either (`c-cancel-effect`, `c-ignore-effect`).

### ignore-damage

Ignore the "take damage" part of an encounter card or enemy attack (e.g. [Deny Existence](/card/05032)).

Ignore the "take damage" aspect of an effect ([Deny Existence](/card/05032)).

### ignore-horror

Ignore the "take horror" part of an encounter card or enemy attack (e.g. [Deny Existence](/card/05032)).

Ignore the "take horror" aspect of an effect ([Deny Existence](/card/05032)).

### ignore-lose-action

Ignore the "lose actions" part of an encounter card or enemy attack (e.g. [Deny Existence](/card/05032)).

Ignore the "lose actions" aspect of an effect ([Deny Existence](/card/05032)).

### ignore-lose-resource

Ignore the "lose resources" part of an encounter card or enemy attack (e.g. [Deny Existence](/card/05032)).

Ignore the "lose resources" aspect of an effect ([Deny Existence](/card/05032)).

### ignore-discard-from-hand

Ignore the "discard cards from hand" part of an encounter card or enemy attack (e.g. [Deny Existence](/card/05032)).

Ignore the "discard cards from your hand" aspect of an effect ([Deny Existence](/card/05032)).

### ignore-use-instead-of

Ignore a card effect that forces you to use willpower in place of another skill (e.g. [Empower Self](/card/06241)).

Ignore a forced stat substitution: "anytime a card effect requires you to use [willpower] instead of [combat], you may ignore that aspect" ([Empower Self](/card/06241)). The inverse of `stats-mod-use-instead-of`. `stat` = the stat being kept (the one the substitution would have replaced).

### ignore-weakness-draw

Send a drawn weakness back without resolving it (e.g. [All In](/card/04309)).

A drawn weakness goes back without resolving ([All In](/card/04309) shuffles it into your deck).

## defeat

Cards that defeat your own investigator on purpose.

### defeat-self

Defeats your own investigator on purpose as part of its effect (e.g. [Ghastly Revelation](/card/05275)).

The card defeats your own investigator ("You are defeated") as a deliberate effect/sacrifice: ["I'll see you in hell!"](/card/03189), [Ghastly Revelation](/card/05275), [Ultimate Sacrifice](/card/60480). Not "if you would be defeated" prevention ([Cheat Death](/card/03310)).
