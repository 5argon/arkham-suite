# Traits and classes

Cards that help cards of a trait, like Tomes or Firearms.

## Compounds

### c-ally-support

Cares about Ally assets: ally slots, readying allies, buffing their health and sanity.

Ally slots, readying allies, raising their health or sanity ([Charisma](/card/02158), [Bonnie Walsh](/card/09019), The Star).

### c-weapon-support

Supports Weapons and their Firearm / Melee / Ranged sub-traits, including hand slots restricted to them.

The Weapon trait and its kinds Firearm, Melee and Ranged ([Extra Ammunition](/card/01026), [Enchant Weapon](/card/07261)), and hand slots for them (["Viola" Case](/card/11012), [Bandolier](/card/02147)).

## trait

Cards that support a trait: finding, discounting, powering up, or rewarding Tomes, Spells, Firearms, Allies, and more.

### trait-gain

A card gains a trait, itself or one it attaches to (e.g. [Enchant Weapon](/card/07261)).

In the card's words, "gains the [[Relic]] trait": `trait` names it. Another card gains it ([Enchant Weapon](/card/07261)'s Relic, ["I'll take that!"](/card/09067)'s Illicit, [The Beyond](/card/90052)'s Geist), or with `self` the card itself, through an upgrade ([Runic Axe](/card/09022), [Hunter's Armor](/card/09021)). Helping cards that already have a trait is `trait-support-*`.

### trait-support-*

Helps cards of the trait: finds them, makes them cheaper, or makes them better.

### trait-support-tome

Finds, plays or rewards Tome assets, such as searching for one or a bonus while you control one (e.g. [Research Librarian](/card/01032)).

### trait-support-firearm

Supports Firearm assets with extra ammo, attack bonuses, searches or discounts (e.g. [Extra Ammunition](/card/01026)).

### trait-support-melee

Rewards attacking with Melee assets, or helps pay for them (e.g. [Flurry of Blows](/card/10037)).

### trait-support-ranged

Boosts attacks made with Ranged assets (e.g. [Marksmanship](/card/04104)).

### trait-support-spell

Finds, discounts, recharges or rewards playing Spell cards (e.g. [Book of Shadows](/card/03154)).

### trait-support-ritual

Plays, discounts or powers up Ritual cards, usually beside Spells ("a [[Spell]] or [[Ritual]] asset") (e.g. [Favor of Baalshandor](/card/60463)).

A card that names Spell and Ritual helps both, so it has both tags ([Uncage the Soul](/card/09095), [Sign Magick](/card/05112)).

### trait-support-insight

Finds, replays or rewards Insight events (e.g. [Eidetic Memory](/card/03306)).

### trait-support-tactic

Finds, discounts or speeds up Tactic events (e.g. [Chuck Fergus](/card/09072)).

### trait-support-relic

Finds, recharges or rewards controlling Relic assets (e.g. [Dr. Elli Horowitz](/card/04021)).

### trait-support-favor

Pays for or rewards Favor cards (e.g. [Antiquary](/card/08124)).

### trait-support-spirit

Finds or pays for Spirit cards (e.g. [Boxing Gloves](/card/60105)).

### trait-support-practiced

Finds and commits Practiced skills (e.g. [Practice Makes Perfect](/card/06197)).

### trait-support-innate

Recovers or otherwise supports Innate skills (e.g. [True Survivor](/card/03273)).

### trait-support-illicit

Finds, speeds up or stores Illicit cards (e.g. [Fence](/card/04108)).

### trait-support-supply

Finds or stores Supply cards (e.g. [Backpack](/card/04037)).

### trait-support-weapon

Finds, plays or upgrades Weapon assets (e.g. [Prepared for the Worst](/card/02184)).

### trait-support-science

Powers up or rewards controlling Science assets (e.g. [Fine Tuning](/card/10054)).

### trait-support-ally

Retrieves, plays, trades or protects Ally assets (e.g. [A Chance Encounter](/card/02270)).

### trait-support-trick

Finds, discounts or speeds up Trick cards (e.g. [Chuck Fergus](/card/09072)).

### trait-support-trap

Brings back or rewards Trap cards (e.g. [Miguel de la Cruz](/card/60551)).

### trait-support-item

Retrieves, discounts, plays or trades Item assets (e.g. [Scavenging](/card/01073)).

### trait-support-fortune

Pays for or boosts Fortune cards (e.g. [Prophetic](/card/08120)).

### trait-support-charm

Finds, plays or pays for Charm assets (e.g. [Mirror Form](/card/60465)).

### trait-support-armor

Pays for or works with Armor cards (e.g. [Bruiser](/card/08122), [Hidden Pocket](/card/09065)).

### trait-support-clothing

Works with Clothing assets, attaching to one or caring about it (e.g. [Hidden Pocket](/card/09065)).

### trait-support-tool

Discounts, boosts or rewards controlling Tool assets (e.g. [Wilson Richards](/card/10001)).

### trait-support-talent

Plays Talent assets at a discount or cashes them in for resources (e.g. the parallel [Jenny Barnes](/card/90084)).

### trait-support-tarot

Finds, boosts or has room for Tarot cards (e.g. [Moon Pendant](/card/54012)).

### trait-support-upgrade

Finds, plays or brings back Upgrade cards, the events that attach to an asset (e.g. [Protective Vest](/card/60159)).

## classes-in-control

Payoffs that scale with how many different classes you control.

### trait-support-dreamlands

Finds or plays Dreamlands cards (e.g. [Call of the Dreamlands](/card/14071)).

### classes-in-control

Scales with the number of different classes among cards you control: the more classes, the bigger the payoff (e.g. [Gang Up](/card/08022)).

Scales with the number of classes among cards you control. `reward` is what scales.

## limit

Printed limits on how many copies there can be, of cards with a trait or of the card itself.

### limit-trait

A printed limit on cards with a trait (e.g. [Moxie](/card/03111): Limit 1 Composure in play).

`per` says whose limit: each investigator's ([Fox Mask](/card/10067), [Track Shoes](/card/05036), and [Moxie](/card/03111)'s "in play", which counts per investigator too), each location's ([Decoy Trap](/card/60562), and a Trap limited where it is attached, [Rope Trap](/card/60578)), or the deck's ([Sacred Covenant](/card/07110)). A limit on the card itself is `limit-self`.

### limit-self

A printed limit on copies of the card itself, "Limit 1 per deck" (e.g. [Occult Lexicon](/card/05316)).

`per` says whose limit: the deck's ([Occult Lexicon](/card/05316)), each investigator's ([Hunter's Instinct](/card/12074)), each location's ([Map the Area](/card/09048)), each asset it attaches to ([Enchant Weapon](/card/07261)) or each enemy ([Hunter's Mark](/card/11026)). "Limit 1 attached asset" (Quickdraw Holster) is how many cards it holds, not a limit on it.
