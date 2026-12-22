# Actions and abilities

What kinds of ability a card has, its keywords, and what it does with actions.

## Compounds

### c-test-action

A Fight, Investigate or Evade, a skill test unless it evades automatically (e.g. [Shrivelling](/card/01060), [Flashlight](/card/01087); not a test: [Cunning Distraction](/card/01078)). Not Parley or Engage.

Test action: a Fight, Investigate or Evade, a skill test unless it evades automatically ([Cunning Distraction](/card/01078), [Decoy](/card/05234)). Parley, Engage, Move and Resign are bold actions too (`action-bold-*`), but not always a test.

### c-extra-actions

Grants additional actions for the turn: more actions, not more per action (distinct from action compression).

More actions. More out of each one is `c-action-compression`.

### c-action-compression

More out of one action than a basic fight, investigation, evasion or move, which give 1 damage, 1 clue, 1 evade or 1 move (e.g. [Vicious Blow](/card/01525)).

More damage, a weapon's own included ([Machete](/card/01520)), or more clues ([Deduction](/card/01539)). Several enemies at once ([Cunning Distraction](/card/01578), [Dynamite Blast](/card/01524)). A second kind of result from the same test ([Breaking and Entering](/card/12050)). A move no move action pays for ([Loner](/card/60557), [Pathfinder](/card/02108)). An ability without its action ([Hand-Eye Coordination](/card/10030)) or an extra attack ([Flurry of Blows](/card/10037)). Not resources, which upkeep gives anyway. More actions are `c-extra-actions`.

### c-action-compression-fight

More out of one fight than 1 damage to 1 enemy (e.g. [Vicious Blow](/card/01525)).

Extra damage, a weapon's own included ([Machete](/card/01520)), an extra attack ([Flurry of Blows](/card/10037)), several enemies at once ([Dynamite Blast](/card/01524)), 2 or more damage at once ([Sneak Attack](/card/01552)), or damage beside a test's result or with no action at all ([Roland Banks](/card/01501)).

### c-action-compression-investigate

More out of one investigation than 1 clue (e.g. [Deduction](/card/01539)).

Extra clues, 2 or more at once ([Scene of the Crime](/card/04103)), a clue beside a test's result ([Interrogate](/card/05020)), or one with no action at all ([Working a Hunch](/card/01537)).

### c-action-compression-evade

More out of one evasion than 1 enemy (e.g. [Cunning Distraction](/card/01578)).

Several enemies at once, disengaging from all ([Elusive](/card/01550)), or an evade beside a test's result or with no action at all ([Breaking and Entering](/card/12050)).

### c-action-compression-move

More out of one move than 1 connecting location (e.g. [Pathfinder](/card/02108)).

A move with no action at all ([Loner](/card/60557)), several moves ([Scout Ahead](/card/08047)), a farther one ([Astral Travel](/card/03034)), or one alongside another effect of the same ability ([Duke](/card/02014)).

### c-parley

Parleys, and what works with parleying ([Alessandra Zorzi](/card/10009)).

Parley: parleys, and what works with parleying ([Alessandra Zorzi](/card/10009)).

## ability

Which kinds of ability the card has: action, free or reaction triggered, or forced.

### ability-action

Has an ability that costs an action (e.g. [Old Book of Lore](/card/01031)).

An ability that costs an action ([action]).

### ability-free

Has a free triggered ability, used without an action (e.g. [Beat Cop](/card/01018)).

A [free] triggered ability.

### ability-reaction

Has a reaction ability (e.g. [Dr. Milan Christopher](/card/01033)).

A [reaction] triggered ability.

### ability-forced

Has a forced ability, which always happens (e.g. [Occult Lexicon](/card/05316)).

A Forced ability.

## action

Taking, gaining, or losing actions: extra actions, immediate actions, and cards whose ability performs a fight, evade, investigate, move, parley, or engage.

An ability that performs the action, bold on the card ("<b>Fight.</b>"), or without the bold word (Doppelgänger, [Hold Up](/card/10026), Beguile). That is the same action, but its test is not "on" that card (Grounded's [free] can't help a Doppelgänger evasion). A card that has you take the action is `action-take-immediate`.

### action-gain-fast

Another card gains fast, so playing it doesn't cost an action (e.g. [Fence](/card/04108)).

Another card gains Fast ([Daisy's Tote Bag](/card/90002), [Directive](/card/90026), [Chuck Fergus](/card/09072), [Fence](/card/04108)). Playing a card through a [free] or [reaction] ability, like [Joey "The Rat" Vigil](/card/02265), doesn't make it fast: that is `play-area-play-from-hand`. A card that is fast is `keyword-fast`.

### action-trigger-ignoring-cost

Resolve an asset's action or free triggered ability (or resolve one again) without paying its cost, often saving the action (e.g. [Hand-Eye Coordination](/card/10030)).

Resolves another card's [action] or [free] ability without paying its cost ([Hand-Eye Coordination](/card/10030), [Dirty Deeds](/card/10080), [Flurry of Blows](/card/10037)), also a Fight ability on a weapon not in play.

### action-trigger-from-hand

Use an asset's ability while the card is still in your hand, without playing it first (e.g. [Anchor Chain](/card/11081)).

Trigger an asset's ability while it is still in your hand (the [Anchor Chain](/card/11081) / [Hand Hook](/card/11082) / [Nautical Charts](/card/11084) cycle).

### action-additional

Gain extra actions for a turn, for you or another investigator, sometimes usable only for one kind of action (e.g. [Leo De Luca](/card/01048)).

### action-additional-attack

Attack again as part of the same card or ability, without spending another action (e.g. [One-Two Punch](/card/60117)).

An extra attack while one card resolves ("fight that enemy again"). An action to use as you like is `action-additional`.

### action-take-immediate

Take an action right away, outside the normal action sequence (e.g. [Swift Reflexes](/card/05156)); extra actions to spend during your turn are `action-additional`.

Take an action immediately, outside the order of the turn ("take an action as if it were your turn": [Quick Thinking](/card/02229), [Swift Reflexes](/card/05156), [Haste](/card/06239), [The Stars Are Right](/card/06028)). More actions for the turn are `action-additional` ([Leo De Luca](/card/01048)). Both are in `c-extra-actions`.

### action-bold-*

An ability of the card performs the action, written in bold like "**Fight.**"

### action-bold-fight

An event or ability that performs a fight (bold "Fight."), usually adding its own bonus to the attack (e.g. [Machete](/card/01020)). Also a card that performs one without the bold word (e.g. [Hold Up](/card/10026)). It works the same, but its test is not "on" that card.

### action-bold-engage

An event or ability that performs an engage (bold "Engage."), often reaching an enemy at another location (e.g. [Righteous Hunt](/card/07109)). Also a card that performs one without the bold word.

### action-bold-evade

An event or ability that performs an evasion attempt (bold "Evade."), often with a different skill or an extra effect (e.g. [Blinding Light](/card/01066)). Also a card that performs one without the bold word (e.g. [Doppelgänger](/card/11058), [Beguile](/card/10010)). It works the same, but its test is not "on" that card, so Grounded can't help a [Doppelgänger](/card/11058) evasion.

### action-bold-investigate

An event or ability that performs an investigation (bold "Investigate."), often with a bonus or an extra reward (e.g. [Flashlight](/card/01087)). Also a card that performs one without the bold word (e.g. [Beguile](/card/10010)). It works the same, but its test is not "on" that card.

### action-bold-move

An event or ability that performs a move (bold "Move."), often going farther or adding a bonus (e.g. [Astral Travel](/card/03034)). Also a card that performs one without the bold word.

### action-bold-parley

An event or ability that performs a parley (bold "Parley."), usually dealing with an enemy without fighting it (e.g. [Persuasion](/card/04105)). Also a card that performs one without the bold word. It works the same, but its test is not "on" that card.

### action-bold-resign

Resign through a card (bold "Resign.") from any location, if the scenario has a resign ability in play (e.g. ["I'm outta here!"](/card/02151)). Also a card that performs one without the bold word.

### action-lose

Lose one or more actions, usually as a drawback or when a bad chaos token is revealed (e.g. [Blinding Light](/card/01066)).

### action-end-turn

End your turn immediately as the price of a powerful effect (e.g. [Pay Day](/card/04233)).

End your turn as a drawback/tradeoff for a powerful effect (distinct from losing a single action).

### action-support-parley

Works with parleying without being a parley: a bonus while parleying, a trigger on one, or playing parley events again (e.g. [Fine Clothes](/card/02272)).

Works with parleys without being one: a bonus while parleying ([Fine Clothes](/card/02272), [On the Beat](/card/60173)), a trigger on one ([Snitch](/card/10078), [British Bull Dog](/card/10065)) or playing parley events again ([Eldritch Tongue](/card/10128)). The card's own parley is `action-bold-parley`.

## keyword

The card's keywords, such as fast, permanent, exceptional, myriad or dreaming.

### keyword-fast

Is fast, so playing it doesn't cost an action (e.g. [Working a Hunch](/card/01037)).

Fast: played without an action. A Fast asset is played during a player window on your turn, a Fast event whenever its play instructions say.

### keyword-permanent

Starts each game in play and can't be discarded (e.g. [Charisma](/card/02158)).

Permanent: starts in play and cannot be discarded.

### keyword-exceptional

Costs twice its experience, with 1 copy per deck (e.g. [Lucky Dice](/card/02230)).

Exceptional: one copy per deck at twice the experience.

### keyword-myriad

Up to 3 copies per deck, where the other copies cost no experience (e.g. [Easy Mark](/card/06026)).

Myriad: up to three copies per deck, the others at no experience.

### keyword-researched

Can only be taken by upgrading its unidentified or untranslated version (e.g. [Strange Solution](/card/02262)).

Researched: taken by upgrading its unidentified or untranslated version.

### keyword-starting

One starting card may begin the game in your opening hand (e.g. [Endurance](/card/60178), level 3).

Starting: one such card may begin the game in your opening hand.

### keyword-dreaming

Enters play facedown with dreams on it and wakes when they are gone (e.g. [Knight's Longsword](/card/14003)).

Dreaming X: enters play facedown with X dreams on it.

### keyword-reward

Earned as a reward from a scenario, then a card a deck can include (e.g. [Aziza Steer](/card/73059)).

Reward: earned from a scenario, then a card a deck can include.

### keyword-bonded

A bonded card: set aside outside your deck, brought in by its partner card, and set aside again instead of discarded (e.g. [Soothing Melody](/card/05314)).

Starts set aside, out of play, and goes back there instead of the discard pile or deck ([Soothing Melody](/card/05314), [Blood-Rite](/card/05317), [Wish Eater](/card/06277), [Essence of the Dream](/card/06113)).

## as-if

Resolving something as if the game state were different (rulebook 1.012): where you are, whose turn it is, what is in your hand, and so on. Being somewhere or engaged "as if" only changes what you can target: an evasion "as if" engaged can target that enemy, but it isn't engaged with you.

### as-if

The card says "as if": something resolves as if the game state were different, such as being at another location or a card being in your hand (e.g. [Guerrilla Tactics](/card/60564)). What it treats as different is `alters`.

## aoo

Attacks of opportunity: actions and plays that avoid provoking them.

### aoo-no-provoke

An action, card play, or ability that does not provoke attacks of opportunity from engaged enemies (e.g. [Cat Burglar](/card/01055)).

This action does not provoke attacks of opportunity. The optional `action` distinguishes blanket protection (e.g. engage actions do not provoke) from a single ability's protection.

### aoo-ignore

You may ignore attacks of opportunity (e.g. [Prophesiae Profana](/card/08045)).

You may ignore attacks of opportunity ([Prophesiae Profana](/card/08045)): an effect is ignored, unlike an action that provokes none.
