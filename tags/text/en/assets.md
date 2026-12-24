# Cards in play

Putting cards into play, the slots they take, and the tokens on them.

## Compounds

### c-asset-handling

Does nothing without an asset of yours in play: attaches to one, places uses on one, readies, resolves, returns or discards one (e.g. [Trusted](/card/04019), [Extra Ammunition](/card/01026)). Not one that can give resources instead ([Emergency Cache](/card/01088)) or attach to an investigator ([Spectral Shield](/card/11071)).

Does nothing without an asset in play: it attaches to one, places uses on it, readies, resolves, returns or discards it ([Trusted](/card/04019), [Extra Ammunition](/card/01026), [Galvanize](/card/60121), [Hand-Eye Coordination](/card/10030), [Calling in Favors](/card/03158), [Sacrifice](/card/04234)), or moves your damage onto assets ([Wrong Place, Right Time](/card/10115)). Not returning only itself to hand ([Magnifying Glass](/card/01030)), not uses as one choice beside another ([Emergency Cache](/card/01088)), and not an attachment an investigator can take instead ([Spectral Shield](/card/11071)).

### c-into-play

Puts a card into play bypassing the play action.

From your hand, deck or discard pile. Playing a card at no cost is still playing it: that is `play-area-play-ignoring-cost`, in `c-economy`.

### c-additional-slot

Grants an extra play slot (arcane, hand, ally, accessory, tarot) so you can field more assets ([Book of Shadows](/card/01070), [Charisma](/card/02158)).

Any kind of slot ([Book of Shadows](/card/01070), [Charisma](/card/02158)).

### c-slot-handling

Lets you play more assets than your slots hold: an extra slot, a card that takes up no slot, copies sharing one, or a slot that holds another kind ([Detective's Colt 1911s](/card/05009)).

An extra slot of any kind (`c-additional-slot`, [Book of Shadows](/card/01070)), a card that ignores its slot (`slot-ignore`, [Trigger Man](/card/09076)), or copies that share one slot (`slot-share`, [Empower Self](/card/06241)).

### c-uses

Starts with uses of its own (Canteen's 3 supplies), which playing it again renews.

Starts with uses of its own, "Uses (3 supplies)" ([Canteen](/card/60573), [Venturer](/card/04018)), which playing it again renews.

### c-evidence

Holds evidence ([Darrell Simmons](/card/09015)).

Holds evidence ([Darrell Simmons](/card/09015)).

### c-discards-itself

Discards itself from play by its own text: as an effect, as an ability's cost, or once its uses run out (e.g. [Lantern](/card/03036), [First Aid](/card/01019)).

Discards itself: the card discards itself from play by its own text, as an effect ([Archaic Glyphs](/card/03025)), as the cost of an ability ([Lantern](/card/03036), [Beat Cop](/card/01018)), or once its uses run out ([First Aid](/card/01019), [Lockpicks](/card/60305)).

### c-leaves-play

Triggers when a card leaves play in any way, being defeated included (e.g. [Key of Ys](/card/03315), [Rookie Cop](/card/60157)).

Leaves play: a card leaving play in any way. A defeated card leaves play too, so "when ... is defeated" ([Rookie Cop](/card/60157)) joins "when ... leaves play" ([Key of Ys](/card/03315)).

## play-area

Moving cards into or out of play: putting them into play directly, playing them from other zones, or returning them to hand or deck.

What a play may be, in the card's words: each parameter narrows it, none leaves any card. Give one tag per trait named ("a [[Spell]] or [[Ritual]] asset" is two).

### play-area-to-hand

Returns a card from play to your hand, often to replay it or save it from the discard pile (e.g. [Magnifying Glass](/card/01040)).

### play-area-to-deck

Sends a card back into your deck instead of the discard pile, shuffled in or placed on the bottom (e.g. [Improvised Shield](/card/09103)).

### play-area-play-*

Plays a card as part of the effect, or uses an investigator's card (`play-area-play-from-investigator`).

### play-area-play-from-hand

Plays a card from your hand as part of its effect, often cheaper (e.g. [Ever Vigilant](/card/03023), [Primed for Action](/card/11023)), or plays itself ([Winds of Power](/card/08063)).

"Play a card from your hand" as part of this effect, paying its cost or less ([Ever Vigilant](/card/03023), [Primed for Action](/card/11023), [Prestidigitation](/card/12052)), "Play it" ([Winds of Power](/card/08063), of itself). Putting it into play instead, without playing it, is `play-area-into-play-from-hand`.

### play-area-play-from-deck

Plays a card from your deck, paying its cost or less, usually after searching for it (e.g. [Calling in Favors](/card/03158)).

A search that ends with "play it" ([Calling in Favors](/card/03158), [Prepared for the Worst](/card/09036)), or with `top`, playing the top card of your deck ([Norman Withers](/card/08004)). Putting it into play instead, without playing it, is `play-area-into-play-from-deck` ([Dr. Elli Horowitz](/card/04021)).

### play-area-play-from-discard

Plays a card from a discard pile, paying its cost or less (e.g. [Wendy's Amulet](/card/01014)).

Another card ([Wendy's Amulet](/card/01014), [De Vermis Mysteriis](/card/05235)), or with `self`, the card itself ([Winging It](/card/04272)). With `only`, it can only be played from there ([A Glimmer of Hope](/card/06245)). Putting it into play instead, without playing it, is `play-area-into-play-from-discard`.

### play-area-into-*

Puts a card into play without playing it.

### play-area-into-play-from-hand

Puts a card from your hand directly into play, skipping the normal play action or cost (e.g. [Sleight of Hand](/card/03029)).

Into play from hand, without playing it.

### play-area-into-play-from-deck

Puts a card directly into play from a deck, skipping your hand (e.g. [Dr. Elli Horowitz](/card/04021)).

Into play from your deck.

### play-area-into-play-from-discard

Puts a card directly into play from a discard pile (e.g. [A Chance Encounter](/card/02270)).

Into play from a discard pile, the card or a copy.

### play-area-play-from-other-zone

Plays a card, paying its cost, from another investigator's hand, from under or on a card, or from cards set aside (e.g. [Bob Jenkins](/card/08016)).

Plays a card, for its cost, from a zone that is not a hand, deck or discard pile of yours, or lets another investigator play it. From your deck or a discard pile is `play-area-play-from-deck` or `play-area-play-from-discard`.

### play-area-play-from-investigator

Plays, puts into play or commits a card from an investigator's deck, discard pile or hand, which can be yours (e.g. [A Chance Encounter](/card/02270)).

Puts an investigator's card into play from their deck ([Flare](/card/02115)) or discard pile ([A Chance Encounter](/card/02270)), plays one from another investigator's hand (["You owe me one!"](/card/05319)), or commits one from another's discard pile ([Copycat](/card/60330)). The `play-area-play-from-*` or `play-area-into-play-*` tag beside it says which zone. Helping them search their own deck is `deck-search-investigator`.

### play-area-play-ignoring-cost

Plays a card without paying its resource cost (e.g. [Easy Mark](/card/06026)).

Plays a card without its resource cost ("its resource cost is considered paid", [Shining Trapezohedron](/card/06329)), so it is in `c-economy`. A lower cost is `cost-discount`, an ability's cost is `action-trigger-ignoring-cost`.

## attach

Cards that attach to an asset, enemy, investigator, or location.

### attach-asset

Attaches to an asset to upgrade it, or attaches assets to itself to hold them (e.g. [Trusted](/card/04019)).

### attach-enemy

Attaches to an enemy, hindering it or rewarding you while it stays attached (e.g. [Bind Monster](/card/02031)).

### attach-investigator

Attaches to an investigator, so it goes wherever they go instead of staying at a location (e.g. [Delay the Inevitable](/card/05021)).

Attaches to an investigator ([Delay the Inevitable](/card/05021), so it stays with that investigator rather than a location.

### attach-location

Attaches to a location, changing what happens there for enemies or investigators (e.g. [Barricade](/card/01038)).

## ready

Readying exhausted cards so they can be used again.

### ready-self

Readies itself after being exhausted, so you can use its exhaust ability again (e.g. [Mauser C96](/card/60306)).

Ready (unexhaust) this card.

### ready-asset

Readies another asset, sometimes only one of a certain trait or class, so its exhaust ability can be used again (e.g. [Galvanize](/card/60121)).

Ready another asset.

## control

Who controls a card: giving an asset to another investigator.

### control-transfer-asset

Move control of an asset between investigators: give it, take it, or play it under someone else's control (e.g. [Teamwork](/card/02018)).

An asset changes hands: given ([Teamwork](/card/02018), [Solemn Vow](/card/06020)), left to be taken ([Pitchfork](/card/10110)), or attached to a card another investigator controls, who takes control of it ([Enchant Weapon](/card/07261)). Resources are `gain-resource-move-investigator`.

## slot

Asset slots: extra slots, converting a slot, sharing one, or taking up no slot.

### slot-additional-accessory

Gives you an extra accessory slot, sometimes only for certain traits (e.g. [Relic Hunter](/card/02157)).

### slot-additional-ally

Gives you an extra ally slot, sometimes only for certain allies (e.g. [Charisma](/card/02158)).

### slot-additional-arcane

Gives you an extra arcane slot, sometimes only for certain traits such as Spell (e.g. [Book of Shadows](/card/01070)).

### slot-additional-hand

Gives you an extra hand slot, sometimes only for certain traits such as Weapon or Tome (e.g. [Bandolier](/card/02147)).

### slot-additional-tarot

Gives you an extra tarot slot (e.g. [Anna Kaslow](/card/05283)).

### slot-ignore

Lets certain assets take up none of the slots they normally would (e.g. [Detective's Colt 1911s](/card/05009)).

A card takes up no slot ([Abigail Foreman](/card/06324)'s attached Tome).

### slot-share

Several copies of this card fit together in a single slot (e.g. [Empower Self](/card/06241)).

Several copies take up one slot ("Up to 3 [Empower Self](/card/06241) cards take up a single arcane slot"). `copies` is how many.

## uses

Uses, the printed pool of charges, ammo, supplies, or secrets on a card, refilling it, placing them elsewhere, or building them up from none.

### uses-replenish

Refills its own uses up to a limit, each round or when a condition is met (e.g. [Physical Training](/card/60131)).

Refills a pool of uses, each round or on a trigger (`conditional`). `usesType` is the pool.

### uses-self-place

Places uses on itself, putting back one it spent or building them up from none (e.g. [.18 Derringer](/card/60505), [Mortar and Pestle](/card/11037)).

Puts a spent use back ([.18 Derringer](/card/60505) after a failed attack, [Chainsaw](/card/60529), [Ornate Bow](/card/04204)'s "nock another arrow"), or builds them up from a printed "Uses (0 charges)" ([Mortar and Pestle](/card/11037), [Decorated Skull](/card/04026)). Its `uses-x-*` with value 0 says it starts empty. On other cards is uses-support, a refill up to a limit `uses-replenish`.

### uses-x-*

The card enters play with these tokens, "Uses (3 charges)".

### uses-x-ammo

Has a printed ammo pool, "Uses (X ammo)", spent to fuel its abilities (e.g. [.45 Automatic](/card/01016)).

### uses-x-charge

Has a printed charge pool, "Uses (X charges)", spent to fuel its abilities (e.g. [Shrivelling](/card/01060)).

### uses-x-supply

Has a printed supply pool, "Uses (X supplies)", spent to fuel its abilities (e.g. [Flashlight](/card/01087)).

### uses-x-secret

Has a printed secret pool, "Uses (X secrets)", spent to fuel its abilities (e.g. [Old Book of Lore](/card/06279)).

### uses-x-evidence

Has a printed evidence pool, "Uses (X evidence)", spent to fuel its abilities (e.g. [Damning Testimony](/card/09059)).

### uses-x-offering

Has a printed offering pool, "Uses (X offerings)", spent to fuel its abilities (e.g. [Wolf Mask](/card/10023)).

### uses-x-resource

Has a printed pool of resources on the card, "Uses (X resources)", kept separate from your resource pool (e.g. [Physical Training](/card/60131)).

Resources kept on the card. Resources for your pool are `gain-resource-*`.

### uses-x-inspiration

Has a printed inspiration pool, "Uses (X inspiration)", spent to fuel its abilities (e.g. [Book of Verse](/card/11005)).

### uses-x-try

Has a printed pool of tries, "Uses (X tries)", spent to fuel its ability (e.g. [Try and Try Again](/card/04159)).

[Try and Try Again](/card/04159).

### uses-x-key

Has a printed key pool, "Uses (X keys)", used up as you investigate with it (e.g. [Old Keyring](/card/60507)).

[Old Keyring](/card/60507).

### uses-x-lock

Has a printed lock pool, "Uses (X locks)" per investigator, removed to unlock its payoff (e.g. [The Council's Coffer](/card/05196)).

[The Council's Coffer](/card/05196).

### uses-x-leyline

Has a printed leyline pool, "Uses (X leylines)", moved onto the board to power its effects (e.g. [Archive of Conduits](/card/08041)).

[Archive of Conduits](/card/08041).

### uses-x-durability

Has a printed durability pool, "Uses (X durability)", spent to boost the asset it is attached to (e.g. [Jury-Rig](/card/08074)).

Edge of the Earth's tools.

### uses-x-renown

Has a printed renown pool, "Uses (X renown)" (e.g. [Center Stage](/card/60357), [Fame](/card/60358)).

[Center Stage](/card/60357), [Fame](/card/60358), [Extravagant Ring](/card/60360).

### uses-x-rumor

Has a printed rumor pool, "Uses (X rumors)" (e.g. [The Grapevine](/card/60359)).

[The Grapevine](/card/60359).

### uses-x-aether

Has a printed aether pool, "Uses (X aether)" (e.g. [Hyperphysical Shotcaster](/card/09119)).

[Hyperphysical Shotcaster](/card/09119).

### uses-x-shell

Has a printed shell pool, "Uses (X shell)" (e.g. [Mauser Tankgewehr M1918](/card/11119)).

[Mauser Tankgewehr M1918](/card/11119).

### uses-x-arrow

Has a printed arrow pool, "Uses (X arrow)" (e.g. [Longbow](/card/60580)).

[Longbow](/card/60580).

### uses-x-time

Has a printed time pool, "Uses (X time)" (e.g. [Makeshift Trap](/card/09100)).

[Makeshift Trap](/card/09100).

### uses-x-lead

Has a printed lead pool, "Uses (X leads)" (e.g. [On Their Heels](/card/11120)).

[On Their Heels](/card/11120).

### uses-support-*

Puts these tokens on your other cards.

### uses-support-ammo

Gives your Firearms more ammo, by adding it to them or holding ammo they can spend as if it were their own (e.g. [Extra Ammunition](/card/01026), [Cleaning Kit](/card/10020)).

### uses-support-charge

Gives your assets more charges, by adding or moving charges onto them or holding charges they can spend as if they were their own (e.g. [Book of Shadows](/card/03154), [Lost Arcana](/card/11078)).

### uses-support-supply

Gives your assets more supplies, by adding them or holding supplies they can spend as if they were their own (e.g. [Emergency Cache](/card/03239), [Cleaning Kit](/card/10020)).

### uses-support-secret

Gives your assets more secrets, by adding or moving secrets onto them or holding secrets they can spend as if they were their own (e.g. [Truth from Fiction](/card/04152), [Typewriter](/card/60272)).

### uses-support-evidence

Adds evidence to an asset you control (e.g. [Darrell Simmons](/card/09015)).


## marker

Something put on a location, enemy or investigator for later effects there.

### marker

Puts something on locations, enemies or investigators that its later effects use (e.g. [Archive of Conduits](/card/08033)).

Its uses moved there ([Archive of Conduits](/card/08041)'s leylines) or resources placed there under a name ([Darrell's Kodak](/card/09016)'s evidence on enemies and treacheries). On another player card is `uses-support-*`.

## token

Tokens a card builds up on itself without a Uses keyword.

### token-accumulate

Builds up tokens on itself as you play, then spends them for a payoff (e.g. [Michael Leigh](/card/08086)).

Resources placed on the card under another name, `tokenName`: "as evidence" ([Michael Leigh](/card/08086), [Microscope](/card/10042)), "as an offering" ([The Hungering Blade](/card/06018)), or a name of its own ([Borrowed Time](/card/04308)'s clicks). They are not uses: a printed "Uses (0 charges)" built up is `uses-self-place` ([Decorated Skull](/card/04026)). Tokens that pile up only as a drawback are not this either ([Fake Credentials](/card/10066)'s suspicion).

## discard

Cards discarding themselves from play, and discarding treacheries already in play.

### discard-from-play-self

Discards itself from play through its own effect or a Forced condition, not merely as an ability's cost (e.g. [Baseball Bat](/card/01074)).

### discard-from-play-self-no-uses

Discards itself once it runs out of uses or sealed tokens (e.g. [First Aid](/card/01019)).

### discard-treachery-in-play

Discard a treachery that is already in play, such as one in a threat area; removal, not a cancel (e.g. [Alter Fate](/card/53009)).

Discard a treachery that is already in play (ongoing/attached), named as one or by a treachery trait ([Alter Fate](/card/53009), [Logical Reasoning](/card/03191)'s Terror card), or a chosen encounter card ([Otherworld Codex](/card/06158)). Removal, not a cancel. "Discard all cards in your threat area" ([Cheat Death](/card/03310)) names no treachery: not this.
