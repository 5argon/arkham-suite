# Costs and resources

What you pay to use an ability or play a card, and where resources come from.

## Compounds

### c-cost-exhaust-self

Exhausts the card as a cost, before the colon of an ability or after it: the broad exhaust-engine surface.

### c-cost-spend-resource

Spends resources, as a cost or in its effect: a payoff for a 'big money' economy.

### c-cost-spend-charge

Spends charges, at any timing (e.g. [Shrivelling](/card/01560)).

### c-cost-spend-ammo

Spends ammo, at any timing (e.g. [.45 Automatic](/card/01516)).

### c-cost-spend-secret

Spends secrets, at any timing (e.g. [Mr. "Rook"](/card/05153)).

### c-cost-spend-supply

Spends supplies, at any timing (e.g. [First Aid](/card/01519)).

### c-cost-discard-self

Discards itself to pay for an ability ([Beat Cop](/card/01018), [Knife](/card/01086), [Stray Cat](/card/01076)): discarding for value. Discarding itself in any way is `c-discards-itself`.

Discards itself as a cost: of an ability, from play ([Beat Cop](/card/01018)) or from hand ([Anchor Chain](/card/11081)), or while the effect resolves ([Broken Bottle](/card/12086)). Running out of uses (`discard-from-play-self-no-uses`) is not.

### c-self-damage

Pay with your own health to activate an ability.

Damage to yourself, as a cost or from a chaos token.

### c-self-horror

Pay with your own sanity to activate an ability.

Horror to yourself, as a cost ([Ward of Protection](/card/01065)) or from a chaos token ([Shrivelling](/card/01060)).

### c-economy

Resources and discounts: gaining or moving resources, cheaper plays, paying from a card's stored resources, plays at no cost.

Gains or shares resources, lowers costs, pays with a card's own resources ([Prophetic](/card/08120), [Sleuth](/card/08121) and their kind), or plays at no cost.

### c-gain-resource

Gaining resources, or giving them to an investigator. Not a refund of what the card spent ([High Roller](/card/04156)), nor moving resources between investigators.

The part of `c-economy` that is income. A refund of what the card spent is not ([High Roller](/card/04156)), and neither is moving resources between investigators.

### c-big-money

Cares about having a large resource pool: converting resources into power or scaling with how many you hold. (Merely generating resources is `c-economy`.)

Having many resources: turning them into power, or scaling with them. Gaining them is `c-economy`.

## cost

What an ability costs: exhausting, discarding, spending uses or resources, taking damage or horror. Also discounts.

Costs of a free triggered ability ([free]): what comes before the colon, so "[free] Discard X: ..." is `cost-free-discard-self`. Not the "Fast." Keyword, which says when a card can be played and is read off the text (`keyword-fast`).

### cost-action-*

The cost of an [action] ability, before the colon.

### cost-action-discard-self

An action ability that costs discarding this card (e.g. [Knife](/card/01086)).

### cost-action-exhaust-self

An action ability that costs exhausting this card (e.g. [Burglary](/card/01045)).

### cost-action-multiple

An ability costing two or more actions, or letting you spend extra actions for more effect (e.g. [Sledgehammer](/card/08094)).

### cost-action-spend-resource

An action ability that costs resources, from your pool or from resources such as evidence on the card (e.g. [Book of Shadows](/card/03154)).

### cost-action-spend-secret

An action ability that costs secrets (e.g. [In the Know](/card/03027)).

An [action] ability that spends a secret.

### cost-action-spend-charge

An action ability that costs charges, usually a spell (e.g. [Shrivelling](/card/01060)); a firearm spending ammo is `cost-action-spend-ammo`.

An [action] ability that spends a charge of this card. Ammo is `cost-action-spend-ammo`.

### cost-action-spend-ammo

An action ability that costs ammo, usually a firearm's attack (e.g. [.45 Automatic](/card/01016)).

An [action] ability that spends an ammo of this card.

### cost-action-spend-supply

An action ability that costs supplies (e.g. [First Aid](/card/01019)).

An [action] ability that spends a supply of this card.

### cost-discount

Reduces the cost of other cards you or others play (e.g. [Ever Vigilant](/card/03023)); a card lowering only its own cost is `cost-discount-self`.

Makes other cards cheaper ([Fence](/card/04108), [Chuck Fergus](/card/09072), [Ever Vigilant](/card/03023), [Robes of Endless Night](/card/60412)), so it is in `c-economy`. A card that makes only itself cheaper is `cost-discount-self`.

### cost-discount-self

Reduces its own cost to play, usually offsetting a high printed cost (e.g. [Extensive Research](/card/60216)).

Makes itself cheaper on a condition, usually from a huge printed cost ([Extensive Research](/card/60216)'s 10). It helps no other card, so it is not in `c-economy`.

### cost-free-*

The cost of a [free] ability, before the colon.

### cost-free-self-damage

A free triggered ability that costs taking damage on your investigator (e.g. [Sophie](/card/03009)).

### cost-free-discard-self

A free triggered ability that costs discarding this card (e.g. [Stray Cat](/card/01076)).

### cost-free-exhaust-self

A free triggered ability that costs exhausting this card (e.g. [Arcane Initiate](/card/01063)).

### cost-free-spend-charge

A free triggered ability that costs charges (e.g. [Bangle of Jinxes](/card/08075)).

### cost-free-spend-resource

A free triggered ability that costs resources, from your pool or from the card itself (e.g. [Physical Training](/card/01017)).

### cost-free-spend-secret

A free triggered ability that costs secrets (e.g. [Eon Chart](/card/08098)).

### cost-free-spend-supply

A free triggered ability that costs supplies (e.g. [Canteen](/card/60573)).

Spends a supply.

### cost-free-self-horror

A free triggered ability that costs taking horror on your investigator (e.g. [Painkillers](/card/02117)).

Takes horror yourself.

### cost-free-spend-clue

A free triggered ability that costs one of your clues, placed on your location (e.g. [Quick Study](/card/04154)).

Spends or places one of your own clues.

### cost-free-spend-offering

A free triggered ability that costs offerings (e.g. [Wolf Mask](/card/10023)).

Spends an offering ([Jacob Morrison](/card/07309)).

### cost-free-spend-durability

A free triggered ability that costs durability (e.g. [Jury-Rig](/card/08074)).

### cost-self-damage

Take damage as an additional cost to play or as an optional price in the effect, not as the cost of a free or reaction triggered ability (e.g. [Blood Eclipse](/card/53001)).

### cost-self-horror

Take horror as an additional cost or built-in price of the card's effect, not as the cost of a free or reaction triggered ability (e.g. [Ward of Protection](/card/01065)).

Takes horror yourself in the effect, not before the colon of a [free] or [reaction] ability ([Ward of Protection](/card/01065): "Cancel ... you take 1 horror").

### cost-discard-card

Discard other cards, from your hand or an asset you control, as a cost to play the card or use an ability (e.g. [Cornered](/card/04160)).

Discard other cards as a cost, whatever the ability's icon, from your hand ([action] [Archaic Glyphs](/card/03025), [free] ["Ashcan" Pete](/card/02005), [reaction] [Wendy Adams](/card/01005)) or an asset you control ([Sacrifice](/card/04234), [Summoned Servitor](/card/09080)). Discarding this card is `cost-*-discard-self`.

### cost-add-doom-self

Places doom on itself as a cost, trading doom for power (e.g. [Blood Pact](/card/07158)).

Places doom on itself to activate an ability. Doom on another card you control ([Word of Woe](/card/09012)), or placed as an effect, is `doom-add`.

### cost-pay-for

Resources or other tokens on this card can be spent to pay for cards with certain traits (e.g. [Prophetic](/card/08120)).

Resources on this card can pay for cards of these `traits` ([Prophetic](/card/08120), [Sleuth](/card/08121), [Bruiser](/card/08122), [Crafty](/card/08123), [Antiquary](/card/08124), [Schoffner's Catalogue](/card/08072)).

### cost-play-*

A cost on top of the printed one to play the card.

### cost-play-spend-action

As an additional cost to play it, spend one or more actions on top of its resource cost (e.g. [Bank Job](/card/10069)).

"Double": an action as an additional cost to play this card. The `cost-*-spend-*` tags are for costs before a colon.

### cost-play-exhaust-self

As an additional cost to play a card, exhaust this card (e.g. [Dayana Esperence](/card/05279) for her attached event).

As an additional cost to play a card, exhaust this card ([Dayana Esperence](/card/05279) playing her attached event). A play cost, not an ability's, so Exhausts leaves it out.

### cost-play-spend-secret

As an additional cost to play a card, spend a secret from this card (e.g. [Dayana Esperence](/card/05279)).

As an additional cost to play a card, spend a secret from this card ([Dayana Esperence](/card/05279)).

### cost-commit-spend-resource

As an additional cost to commit it to a skill test, spend resources from your pool (e.g. ["Watch this!"](/card/03233)).

As an additional cost to commit this card to a skill test, spend resources from your pool (["Watch this!"](/card/03233): "spend up to 3 resources"). A commit cost, not an ability cost: `cost-*-spend-resource` are costs before a colon.

### cost-effect-discard-self

Discards itself while its effect resolves, to get something for it (e.g. [Broken Bottle](/card/12086)).

An additional cost after the colon: "you may discard Broken Bottle to deal +1 damage" ([Broken Bottle](/card/12086), [Ice Pick](/card/08107), [Decoy Trap](/card/60562), [Knight of Swords](/card/54005)). Before the colon of an ability it is `cost-action-discard-self`, `cost-free-discard-self` or `cost-reaction-discard-self`.

### cost-effect-exhaust-self

Exhausts itself while its effect resolves, to get something for it (e.g. [Machete](/card/12020)).

An additional cost after the colon: "you may exhaust Machete to deal +1 damage" ([Machete](/card/12020), [Ceremonial Sickle](/card/09082), [Old Compass](/card/12083)). Before the colon it is `cost-action-exhaust-self`, `cost-free-exhaust-self` or `cost-reaction-exhaust-self`. An effect that ignores costs doesn't skip it.

### cost-effect-spend-charge

Spends charges while its effect resolves, to get something for them (e.g. [Cosmic Flame](/card/12059)).

### cost-effect-spend-secret

Spends secrets while its effect resolves, or turns them into something else (e.g. [Old Book of Lore](/card/06279)).

### cost-effect-spend-resource

Spends resources as part of its effect, not to use an ability (e.g. ["You've had worse..."](/card/11054)).

You may spend resources while the effect resolves, for more of it ([Contingency](/card/60383), ["You've had worse..."](/card/11054), [Friends in Low Places](/card/09060)). Before the colon of an ability it is `cost-action-spend-resource`, `cost-free-spend-resource` or `cost-reaction-spend-resource`. Not what you must pay to keep a card in play ([Hired Muscle](/card/02027)).

### cost-reaction-*

The cost of a [reaction] ability, before the colon.

### cost-reaction-self-damage

A reaction that costs taking damage on your investigator (e.g. [Ritual Dagger](/card/60475)).

### cost-reaction-discard-self

A reaction that costs discarding this card (e.g. [Disc of Itzamna](/card/60207)).

### cost-reaction-exhaust-self

A reaction that costs exhausting this card (e.g. [Rabbit's Foot](/card/01075)).

### cost-reaction-self-horror

A reaction that costs taking horror on your investigator, not horror placed on the card itself (e.g. [Meat Cleaver](/card/12085)).

You take the horror, or an investigator it can be assigned to ([Forbidden Knowledge](/card/01058)). Not horror placed on this card, which is its own sanity and no tag (Aquinnah). The same goes for *-damage-self.

### cost-reaction-spend-charge

A reaction that costs charges (e.g. [Grotesque Statue](/card/60421)).

### cost-reaction-spend-resource

A reaction that costs resources, from your pool or from resources such as evidence on the card (e.g. [Lucky Dice](/card/02230)).

### cost-reaction-spend-clue

A reaction that costs one of your clues, placed on your location (e.g. [Dr. William T. Maleson](/card/02302)).

Spends or places one of your own clues. Placing one as a benefit is clue-place.

### cost-reaction-spend-secret

A reaction that costs secrets (e.g. [Scrying Mirror](/card/60406)).

Spends a secret.

### cost-reaction-spend-supply

A reaction that costs supplies (e.g. [Bandages](/card/08073)).

### cost-reaction-spend-ammo

A reaction that costs ammo, such as a counter-shot or follow-up attack (e.g. [Service Revolver](/card/60158)).

Spends an ammo ([Service Revolver](/card/60158), the follow-up shot of [Thompson Submachine Gun](/card/60182) and [Isabelle's Twin .45s](/card/12014)).

## gain

Gaining or moving resources, and giving enemies or cards a keyword such as aloof, retaliate, or fast.

### gain-aloof

Gives an enemy the aloof keyword, so it won't engage you on its own (e.g. [Hiding Spot](/card/03038)).

### gain-retaliate

Gives an enemy the retaliate keyword, so a failed attack against it provokes an attack back (e.g. [Knuckleduster](/card/03110)).

### gain-alert

Gives an enemy the alert keyword, so a failed evasion attempt against it provokes an attack (e.g. [String Along](/card/11052)).

An enemy gains Alert, so it attacks on failed evasions ([Daring](/card/06111)).

### gain-fast-other

Another card gains fast, so playing it doesn't cost an action (e.g. [Fence](/card/04108)).

Another card gains Fast ([Daisy's Tote Bag](/card/90002), [Directive](/card/90026), [Chuck Fergus](/card/09072), [Fence](/card/04108)). Playing a card through a [free] or [reaction] ability, like [Joey "The Rat" Vigil](/card/02265), doesn't make it fast: that is `play-area-play-from-hand`. A card that is fast is `keyword-fast`.

### gain-resource-you

You gain resources (e.g. [Hot Streak](/card/50006)).

### gain-resource-investigator

Another investigator, or whoever performs the test, gains resources: economy support for the team (e.g. [Stand Together](/card/60118)).

### gain-resource-move-investigator

Moves or trades resources between investigators rather than gaining new ones (e.g. [Teamwork](/card/02018)).

Moves resources between investigators' pools. No value, since the amount varies.
