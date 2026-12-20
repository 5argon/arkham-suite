# The chaos bag

Chaos tokens: adding, removing, sealing, revealing and ignoring them.

## Compounds

### c-chaos-token-control

Plays with the chaos-bag draw: reveal more, ignore, cancel, predict, change a modifier, treat tokens as something else, or seal bad tokens away.

### c-token-reveal

Reveals chaos tokens by itself, or more of them than a test asks for ([Jacqueline Fine](/card/60401)).

Reveals chaos tokens itself ([Voice of Ra](/card/60416)) or more of them than a test asks for ([Grotesque Statue](/card/60421)): everything that reveals extra tokens ([Jacqueline Fine](/card/60401)). Replacing one with another is not.

### c-ignore-token

Ignores a chaos token, its effects or its modifier ([Agatha Crane](/card/11007)).

Ignores a chaos token, its effects or its modifier, in those words ([Agatha Crane](/card/11007), [Oculus Mortuum](/card/11038)).

### c-seal

Seals chaos tokens, spends or reveals sealed ones, or pays off sealing.

Cards with "seal", as ArkhamDB tags them: seal any kind of chaos token on a card, spend or release sealed tokens wherever they are ([Hallow](/card/07301)), resolve a sealed token instead of a revealed one, or pay off sealing ([The Codex of Ages](/card/04013), the TDC "Seal (X)" cycle, [Premonition](/card/04199), [Oculus Mortuum](/card/11038)).

### c-bless

Plays with bless tokens: adds, removes, seals, counts or pays them off ([Sister Mary](/card/07001)).

Bless: adding, removing, sealing, counting or paying off [bless] tokens ([Sister Mary](/card/07001)).

### c-curse

Plays with curse tokens: adds, removes, seals, counts or pays them off.

Curse: adding, removing, sealing, counting or paying off [curse] tokens.

### c-chaos-token-downside

Suffers when a bad chaos symbol is revealed: the risk side of spell weapons ([Shrivelling](/card/01060), [Blinding Light](/card/01066)).

Something bad when a symbol is revealed ([Shrivelling](/card/01060), [Blinding Light](/card/01066)).

## chaos

The chaos bag: revealing, ignoring, changing, sealing, predicting, and adding or removing tokens.

Ignoring a token's effect or modifier, in those words ([Agatha Crane](/card/11007) and [Diana Stanley](/card/05004) need that). A token treated as another one or as 0 is `chaos-treat-token-as` / `chaos-modifier`.

### chaos-bag-add-*

Puts the token into the chaos bag.

### chaos-bag-add-bless

Add bless tokens to the chaos bag (e.g. [Keep Faith](/card/07034)).

### chaos-bag-add-curse

Add curse tokens to the chaos bag, as an effect or as a cost to play or trigger the card (e.g. [Promise of Power](/card/07032)).

### chaos-bag-remove-*

Takes the token out of the chaos bag.

### chaos-bag-remove-bless

Remove bless tokens from the chaos bag, often as a cost to pay for a powerful effect (e.g. [Hallow](/card/07301)).

### chaos-bag-remove-curse

Remove curse tokens from the chaos bag, returning them to the token pool (e.g. [Harmony Restored](/card/07230)).

### chaos-bag-replace

Swap tokens in the chaos bag, replacing curse tokens with bless tokens or the other way around (e.g. [Tides of Fate](/card/07030)).

### chaos-downside-*

What you lose when a bad token is revealed.

### chaos-downside-damage

Causes damage as a penalty when certain chaos tokens are revealed for this card (e.g. [Alchemical Transmutation](/card/03032)).

### chaos-downside-horror

Causes horror as a penalty when certain chaos tokens are revealed for this card (e.g. [Shrivelling](/card/01060)).

### chaos-downside-resource

Lose resources as a penalty when certain chaos tokens are revealed for this card (e.g. [Ineffable Truth](/card/60409)).

### chaos-downside-action

Lose actions (one, or all you have left) as a penalty when certain chaos tokens are revealed for this card (e.g. [Blinding Light](/card/01066)).

Lose actions when a bad symbol is revealed during this card's own test ([Blinding Light](/card/01066)). Leave `value` out for all remaining actions ([Rite of Seeking](/card/02028)).

### chaos-downside-discard

Discard something when certain chaos tokens are revealed for this card: the card itself, a card in hand, or an asset (e.g. [Baseball Bat](/card/01074)).

Something is discarded when a bad symbol is revealed for this card: itself ([Baseball Bat](/card/01074)), a card from hand ([Mists of R'lyeh](/card/04029)), or an asset you control ([Astral Travel](/card/03034), [Recharge](/card/03197)). Which one is on the card's other tags.

### chaos-do-not-reveal

Skip revealing chaos tokens for a skill test entirely, so the chaos bag can't hurt you (e.g. [Will to Survive](/card/60512)).

### chaos-ignore-effect

Ignore a revealed chaos token's effects, either its symbol effect or the whole token (e.g. [Defiance](/card/02190)).

### chaos-ignore-modifier

Ignore a revealed chaos token's modifier (e.g. [Dawn Star](/card/10131)). Treating it as 0 is `chaos-modifier`.

"Ignore the modifier" of a revealed token ([Dawn Star](/card/10131), [Defiance](/card/02190)). "Treat its modifier as 0" is `chaos-modifier` with treatAs: 0 ([Jim Culver](/card/02004), Accursed).

### chaos-modifier

Change a revealed chaos token's modifier, flipping a minus to a plus or treating it as a value like +1 or 0 (e.g. [Sure Gamble](/card/01056), [Jim Culver](/card/02004)).

CHANGE a revealed token's modifier to something else: flip its sign ([Sure Gamble](/card/01056), ["Hit me!"](/card/08112)) or treat it as a value (`treatAs`: Skeptic's +1, [Jim Culver](/card/02004)'s 0). "Ignore the modifier" is `chaos-ignore-modifier`.

### chaos-resolve-choose

Reveal extra chaos tokens, then choose which ones to resolve and ignore the rest (e.g. [Olive McBride](/card/04197)).

Several tokens are revealed, you CHOOSE which to resolve and IGNORE the rest ([Grotesque Statue](/card/60421), [Olive McBride](/card/04197)).

### chaos-reveal-*

Changes how tokens are revealed.

### chaos-reveal-before-effect

Acts just before chaos tokens are revealed for a test: add tokens, name a symbol to ignore, or reveal extra or early (e.g. [Blessed Blade](/card/07018)).

Acts in the window just BEFORE chaos tokens are revealed for a test: add tokens ([Guided by Faith](/card/10025)), name a symbol to ignore ([Defiance](/card/02190)), or reveal extra ([Breath of the Sleeper](/card/11066)) or early ([Scrying Mirror](/card/60406)).

### chaos-treat-token-as

Treat a revealed chaos token as a different token, such as an elder sign or a "0" token (e.g. [Eucatastrophe](/card/05324), [Snipe](/card/08087)).

Treat a revealed token as a DIFFERENT token (`to`): [Eucatastrophe](/card/05324) and [Father Mateo](/card/04004) turn it into an [elder_sign], [Jim Culver](/card/02004) may treat an [elder_sign] as a [skull], [Snipe](/card/08087) treats symbols as a "0" token.

### chaos-resolve-additional

Resolve a chaos token effect an additional time, or resolve an elder sign effect on top of the tokens revealed (e.g. [Eldritch Inspiration](/card/05033)).

### chaos-symbol-payoff

Gain a bonus when a specific chaos token is revealed, such as extra damage, a clue, readying, or returning to hand (e.g. [Song of the Dead](/card/02112)).

A BONUS when a certain symbol is revealed ([Song of the Dead](/card/02112)'s "+2 damage if [skull]"). Something bad is `chaos-downside-*`.

### chaos-predict

Know a chaos token's outcome early: name a token, number, or even/odd before the test, or reveal before committing (e.g. [Recall the Future](/card/04158)).

Know a chaos token's outcome before it matters: name a token, number, or parity before the test ([Recall the Future](/card/04158), [Crystal Pendulum](/card/60411), [Prescient](/card/60419)), or reveal it before committing cards ([Scrying Mirror](/card/60406)).

### chaos-reveal-token-*

Something happens when the token is revealed.

### chaos-reveal-token-auto-fail

Has an effect keyed to the auto-fail token being revealed, as a bonus or a penalty (e.g. [Baseball Bat](/card/01074)).

### chaos-reveal-token-bless

Has an effect keyed to a bless token being revealed, as a bonus or a penalty (e.g. [Blessed Blade](/card/07018)).

### chaos-reveal-token-cultist

Has an effect keyed to a cultist token being revealed, as a bonus or a penalty (e.g. [Second Sight](/card/12062)).

### chaos-reveal-token-curse

Has an effect keyed to a curse token being revealed, as a bonus or a penalty (e.g. [Armageddon](/card/07117)).

### chaos-reveal-token-elder-sign

Has an effect keyed to an elder sign token being revealed, as a bonus or a penalty (e.g. [.35 Winchester](/card/06195)).

### chaos-reveal-token-elder-thing

Has an effect keyed to an elder thing token being revealed, as a bonus or a penalty (e.g. [Dread Curse of Azathoth](/card/60474)).

### chaos-reveal-token-skull

Has an effect keyed to a skull token being revealed, as a bonus or a penalty (e.g. [Song of the Dead](/card/02112)).

### chaos-reveal-token-tablet

Has an effect keyed to a tablet token being revealed, as a bonus or a penalty (e.g. [Shadowmeld](/card/60461)).

### chaos-reveal-token-symbol

Cares about any token with a symbol, which bless, curse and frost tokens are too (e.g. [Eldritch Whispers](/card/60471)).

Any token with a symbol, in the card's words: "a symbol token", "a token with a symbol", "if a symbol was revealed" ([Eldritch Whispers](/card/60471), [Read the Signs](/card/10101), [Butterfly Effect](/card/07160)). [bless], [curse] and [frost] are symbol tokens too, so these work with them, while `chaos-reveal-token-bless` and `chaos-reveal-token-curse` are for a card that names one.

### chaos-reveal-token-modifier

Cares about a revealed token by whether its modifier is negative, which a curse token is and a bless token is not (e.g. [Nautical Prowess](/card/98014)).

A token by the sign of its modifier, in the card's words: "a chaos token with a non-negative modifier" ([.35 Winchester](/card/06195) under the taboo list), which a [bless] token's +2 is; "a chaos token with a negative modifier" ([Nautical Prowess](/card/98014)), which a [curse] token's -2 is.

### chaos-reveal-more

Reveal additional chaos tokens for a skill test, often so you can pick which one to resolve (e.g. [Olive McBride](/card/04197)).

Reveal MORE tokens than the skill test asks for ([Grotesque Statue](/card/60421), ["Eat lead!"](/card/52002), [Katarina Sojka](/card/11069)). Replacing the revealed token with another is `chaos-reveal-another-instead`.

### chaos-reveal-manual

The card itself asks you to reveal chaos tokens, outside a skill test's own reveal (e.g. [Voice of Ra](/card/60416)).

The card ITSELF asks to reveal tokens, with no skill test revealing them ([Voice of Ra](/card/60416), [Rod of Carnamagos](/card/10085), [Hypnotic Gaze](/card/02153)). [Jacqueline Fine](/card/60401) works on these as well as on a test's.

### chaos-reveal-another-instead

Cancel or ignore a revealed chaos token and reveal a new one in its place, or resolve a specific token instead (e.g. [Wendy Adams](/card/01005)).

### chaos-reveal-sealed-instead

When a chaos token would be revealed, resolve a token sealed on a card instead of drawing from the bag (e.g. [Favor of the Sun](/card/07272)).

### chaos-seal-token-*

Seals the token on a card.

### chaos-seal-token-0

Seal a 0 token, taking it out of the chaos bag (e.g. [Shards of the Void](/card/04310)).

### chaos-seal-token-plus-1

Seal a +1 token, taking it out of the chaos bag (e.g. [Crystalline Elder Sign](/card/04235)).

Seal a "+1" token ([Misdirection](/card/11043) "Seal (+1 or 0)", [Bulwark](/card/11028), [Crystalline Elder Sign](/card/04235)).

### chaos-seal-token-any

Search the chaos bag for tokens of your choice and seal them (e.g. [Protective Incantation](/card/04031)).

Seal token(s) of your CHOICE, searched out of the bag ([Protective Incantation](/card/04031), [Unrelenting](/card/07196)).

### chaos-seal-token-auto-fail

Seal the auto-fail token, taking it out of the chaos bag (e.g. [Seal of the Seventh Sign](/card/04311)).

### chaos-seal-token-cultist

Can seal a cultist token, taking it out of the chaos bag (e.g. [The Chthonian Stone](/card/04030)).

### chaos-seal-token-elder-sign

Seal an elder sign token, taking it out of the chaos bag (e.g. [The Codex of Ages](/card/04013)).

### chaos-seal-token-elder-thing

Can seal an elder thing token, taking it out of the chaos bag (e.g. [The Chthonian Stone](/card/04030)).

### chaos-seal-token-skull

Can seal a skull token, taking it out of the chaos bag (e.g. [The Chthonian Stone](/card/04030)).

### chaos-seal-token-tablet

Can seal a tablet token, taking it out of the chaos bag (e.g. [The Chthonian Stone](/card/04030)).

### chaos-seal-token-bless

Seal bless tokens from the chaos bag, usually to release or spend them later (e.g. [Shield of Faith](/card/07221)).

### chaos-seal-token-curse

Seal curse tokens, taking them out of the chaos bag until they are released (e.g. [Favor of the Moon](/card/07271)).

### chaos-seal-revealed

Seal a token that was revealed, during a skill test or at random from the bag, rather than one you chose (e.g. [Premonition](/card/04199)).

Seal a token that was REVEALED, during a test ([Dial of Ancients](/card/11046)) or drawn at random from the bag (both Premonitions), rather than one searched out by choice (`chaos-seal-token-any`).

### chaos-recycle-token

Return a revealed bless or curse token to the chaos bag after the test instead of to the token pool (e.g. [Sacred Covenant](/card/07110)).

A revealed [bless] or [curse] token goes back INTO the chaos bag instead of the token pool ([Book of Psalms](/card/07017), [Blessed Blade](/card/10034), [Tempt Fate](/card/07037)).

### chaos-spend-sealed

Release sealed chaos tokens, or return them to the token pool, to pay for or power an effect (e.g. [Shield of Faith](/card/07221)).

Releases SEALED tokens or returns them to the pool, as a cost or in an effect ("release a chaos token sealed on it:", "returning 3 sealed [bless] tokens to the token pool"). Sealing them is `chaos-seal-*`.

### chaos-bag-count-condition

Only works or scales based on how many bless or curse tokens are in the chaos bag (e.g. [The Stygian Eye](/card/07263)).

Depends on the NUMBER of [bless] or [curse] tokens in the chaos bag ("if there are 10 [curse] tokens in the chaos bag", "X = the number of [bless] tokens in the bag").
