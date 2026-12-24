# Between scenarios

Experience, exile, and what happens to your deck after a scenario.

## Compounds

### c-deck-progression

Earns experience or victory points, or makes upgrading and purchasing cards cheaper.

Deck Progression: earns experience, banks victory points, or makes buying with it cheaper or free.

## campaign

Benefits between scenarios, such as improving your deck for less experience.

### campaign-deck-swap-between-games

Swaps cards of your deck between scenarios (e.g. [Adaptable](/card/02110)).

Swap cards of your deck for others between scenarios ([Adaptable](/card/02110)).

### campaign-experience

Earns or gives you experience (e.g. [Charon's Obol](/card/03308)).

Earns or gains experience: at deck creation ([In the Thick of It](/card/08125), [Ascetic](/card/11095)) or as scenarios end ([Charon's Obol](/card/03308), [The Great Work](/card/11068a), ["Let God sort them out..."](/card/06160)). Victory points a card banks by adding itself to the victory display are `victory-display-self`.

### campaign-upgrade-discount

Upgrading cards costs less experience (e.g. [Arcane Research](/card/04109)).

Upgrading cards costs less experience ([Arcane Research](/card/04109), [Down the Rabbit Hole](/card/08059), [Shrewd Analysis](/card/04106)).

### campaign-purchase-discount

Purchasing cards costs less experience (e.g. [Pelt Shipment](/card/10109)).

Purchasing cards costs less experience, new ones ([Pelt Shipment](/card/10109)) or exiled ones again ([Déjà Vu](/card/60531)).

### campaign-upgrade-sheet

Marks a checkbox on an upgrade sheet without spending experience (e.g. [Refine](/card/09121)).

Marks a checkbox on an upgrade sheet without spending experience ([Refine](/card/09121), [The Raven Quill](/card/09042)).

## customizable

Customizable cards with an upgrade sheet.

### customizable

Comes with an upgrade sheet: spend experience to check boxes and unlock new abilities (e.g. [Runic Axe](/card/09022)).

Has an upgrade sheet. What an upgrade gives has tags like the printed text, each naming its `upgrade`, which tells the level it takes.

## exile

Exile: cards removed from your deck when used, bought back with experience.

### exile-self

This card is exiled when used: removed from your deck until you spend experience to buy it again (e.g. [A Test of Will](/card/03156)).

Leaves your deck when used, and has to be bought again with experience. Coming back from the discard pile is discard-from-play, gone for this scenario only is `remove-from-game-self`.

## tarot-reading

The Circle Undone's tarot reading deck.

### tarot-reading

Draws from the tarot reading deck before each game, for an upright effect of yours (e.g. [Observed](/card/54013)).

The effects are printed on the reading cards, so they are not tagged here. Tarot assets in your deck are `trait-support-tarot`.

## trauma

Trauma, which lasts for the rest of the campaign: suffering it or removing it.

### trauma-suffer

You or another investigator suffers physical or mental trauma (e.g. [Ghastly Revelation](/card/05275)).

### trauma-remove

Removes trauma from your investigator (e.g. [Spiritual Healing](/card/11098)).

## victory

The victory display: adding this card or an encounter card to it.

### victory-display-self

Adds itself to the victory display, often scoring victory points or extra experience (e.g. [Delve Too Deep](/card/02111)).

Adds itself to the victory display ([Delve Too Deep](/card/02111)).

### victory-display-add-encounter

Adds an encounter card, such as a defeated enemy or a passed treachery, to the victory display (e.g. [The Eye of Truth](/card/06325)).

Adds an encounter card to the victory display ([The Eye of Truth](/card/06325)). Itself is `victory-display-self`.
