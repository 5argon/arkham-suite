# Chaos bag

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

Ignoring a token's effect or modifier, in those words ([Agatha Crane](/card/11007) and [Diana Stanley](/card/05004) need that). A token treated as another one or as 0 is `chaos-treat-token-as` / `chaos-change-modifier`.

### chaos-bag-*

The bless and curse tokens in the chaos bag: adding them, taking them out, swapping one kind for the other, putting revealed ones back, or counting them.

### chaos-bag-add-bless

Add bless tokens to the chaos bag (e.g. [Keep Faith](/card/07034)).

Replacing [curse] tokens with [bless] tokens puts bless tokens in the bag too, but the cards say "replace", so it is `chaos-bag-replace` ([Cryptic Grimoire](/card/07022), [Tides of Fate](/card/07030)). Putting a revealed [bless] token back is `chaos-bag-return-bless`.

### chaos-bag-add-curse

Add curse tokens to the chaos bag, as an effect or as a cost to play or trigger the card (e.g. [Promise of Power](/card/07032)).

### chaos-bag-remove-bless

Remove bless tokens from the chaos bag, often as a cost to pay for a powerful effect (e.g. [Hallow](/card/07301)).

### chaos-bag-remove-curse

Remove curse tokens from the chaos bag, returning them to the token pool (e.g. [Harmony Restored](/card/07230)).

### chaos-bag-replace

Swap tokens in the chaos bag, replacing curse tokens with bless tokens or the other way around (e.g. [Tides of Fate](/card/07030)).

### chaos-bag-return-bless

Return a revealed bless token to the chaos bag instead of the token pool (e.g. [Blessed Blade](/card/10034)).

A [bless] token revealed during a test goes to the token pool, so it is revealed only once. These cards put it back in the bag to be revealed again ([Sacred Covenant](/card/07110), [Beloved](/card/07036), [Blessing of Isis](/card/07190)). Adding new ones is `chaos-bag-add-bless`. Canceling a token so that it goes back and a new one is revealed is `chaos-reveal-another-instead`.

### chaos-bag-return-curse

Return a revealed curse token to the chaos bag instead of the token pool (e.g. [Blasphemous Covenant](/card/07113)).

A [curse] token revealed during a test goes to the token pool, so it is revealed only once. These cards put it back in the bag to be revealed again, a cost for what they give you. [Twilight Diadem](/card/10134) puts back a [bless] or a [curse] token, so it has both return tags.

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

### chaos-downside-fail

The test automatically fails when certain chaos tokens are revealed for this card (e.g. [Old Hunting Rifle](/card/04273)).

A [skull] fails the rifle's attack however high its skill value is, and so does a [skull] from the extra token of ["Hit me!"](/card/08112). The rifle also jams until you spend an action to clear it, but that loses no action, so it is not `chaos-downside-action`.

### chaos-do-not-reveal

Skip revealing chaos tokens for a skill test entirely, so the chaos bag can't hurt you (e.g. [Will to Survive](/card/60512)).

### chaos-ignore-effect

Ignore a revealed chaos token's effects, either its symbol effect or the whole token (e.g. [Defiance](/card/02190)).

### chaos-ignore-modifier

Ignore a revealed chaos token's modifier (e.g. [Dawn Star](/card/10131)). Treating it as 0 is `chaos-change-modifier`.

"Ignore the modifier" of a revealed token ([Dawn Star](/card/10131), [Defiance](/card/02190)). "Treat its modifier as 0" is `chaos-change-modifier` with treatAs: 0 ([Jim Culver](/card/02004), Accursed).

### chaos-change-modifier

Change a revealed chaos token's modifier, flipping a minus to a plus or treating it as a value like +1 or 0 (e.g. [Sure Gamble](/card/01056), [Jim Culver](/card/02004)).

Change a revealed token's modifier to something else: flip its sign ([Sure Gamble](/card/01056), ["Hit me!"](/card/08112)) or treat it as a value (`treatAs`: Skeptic's +1, [Jim Culver](/card/02004)'s 0). "Ignore the modifier" is `chaos-ignore-modifier`.

### chaos-reveal-*

Revealing chaos tokens: when and how many are revealed, which ones a card cares about, and what it gains from them.

### chaos-reveal-before-effect

Acts just before chaos tokens are revealed for a test: add tokens, name a symbol to ignore, or reveal extra or early (e.g. [Blessed Blade](/card/07018)).

Acts in the window just before chaos tokens are revealed for a test: add tokens ([Guided by Faith](/card/10025)), name a symbol to ignore ([Defiance](/card/02190)), or reveal extra ([Breath of the Sleeper](/card/11066)) or early ([Scrying Mirror](/card/60406)).

### chaos-treat-token-as

Treat a revealed chaos token as a different token, such as an elder sign or a "0" token (e.g. [Eucatastrophe](/card/05324), [Snipe](/card/08087)).

Treat a revealed token as a different token (`to`): [Eucatastrophe](/card/05324) and [Father Mateo](/card/04004) turn it into an [elder_sign], [Jim Culver](/card/02004) may treat an [elder_sign] as a [skull], [Snipe](/card/08087) treats symbols as a "0" token.

### chaos-resolve-additional

Resolve a chaos token's effect on top of the tokens revealed, as if it had been revealed too (e.g. [Evanescent Ascension](/card/10039)).

`token` says which token's effect. Treating a revealed token as another one, so that the other effect replaces its own, is `chaos-treat-token-as` ([Blessing of Isis](/card/07190)). [Eldritch Inspiration](/card/05033) resolves an effect again, but the effect of a Mystic card that a token set off, not a token's, so it is not this tag.

### chaos-reveal-payoff

Gain a bonus when a specific chaos token is revealed, such as extra damage, a clue, readying, or returning to hand (e.g. [Song of the Dead](/card/02112)).

A bonus when a certain token is revealed ([Song of the Dead](/card/02112)'s "+2 damage if [skull]"), a "0" ([Shards of the Void](/card/04310)) or a [bless] ([Ofuda](/card/10022)) as much as a symbol. Which tokens is said by `chaos-reveal-token`, `chaos-reveal-token-symbol` or `chaos-reveal-token-modifier` beside it. Something bad is `chaos-downside-*`, naming a token before the test is `chaos-predict`, and canceling, ignoring or changing a token is not a payoff.

### chaos-predict

Know a chaos token's outcome early: name a token, number, or even/odd before the test, or reveal before committing (e.g. [Recall the Future](/card/04158)).

Know a chaos token's outcome before it matters: name a token, number, or parity before the test ([Recall the Future](/card/04158), [Crystal Pendulum](/card/60411), [Prescient](/card/60419)), or reveal it before committing cards ([Scrying Mirror](/card/60406)). A card committed after the reveal ([Timely Intervention](/card/12081)) knows the tokens but predicts nothing: `commit-after-reveal`.

### chaos-reveal-token

Has an effect keyed to certain tokens being revealed, as a bonus or a penalty (e.g. [Song of the Dead](/card/02112)).

### chaos-reveal-token-symbol

Cares about any token with a symbol, which bless, curse and frost tokens are too (e.g. [Eldritch Whispers](/card/60471)).

Any token with a symbol, in the card's words: "a symbol token", "a token with a symbol", "if a symbol was revealed" ([Eldritch Whispers](/card/60471), [Read the Signs](/card/10101), [Butterfly Effect](/card/07160)). [bless], [curse] and [frost] are symbol tokens too, so these work with them, while `chaos-reveal-token` is for a card that names them.

### chaos-reveal-token-modifier

Cares about a revealed token by whether its modifier is negative, which a curse token is and a bless token is not (e.g. [Nautical Prowess](/card/98014)).

A token by the sign of its modifier, in the card's words: "a chaos token with a non-negative modifier" ([.35 Winchester](/card/06195) under the taboo list), which a [bless] token's +2 is; "a chaos token with a negative modifier" ([Nautical Prowess](/card/98014)), which a [curse] token's -2 is.

### chaos-reveal-more

Reveal additional chaos tokens for a skill test, often so you can pick which one to resolve (e.g. [Olive McBride](/card/04197)).

Reveal more tokens than the skill test asks for ([Grotesque Statue](/card/60421), ["Eat lead!"](/card/52002), [Katarina Sojka](/card/11069)). Replacing the revealed token with another is `chaos-reveal-another-instead`.

### chaos-reveal-more-choose

Reveal more chaos tokens than the test asks for, then choose which of them to resolve (e.g. [Olive McBride](/card/04197)).

The cards reveal several tokens ([Grotesque Statue](/card/60421), [Dark Prophecy](/card/04032), [Against All Odds](/card/04202)), you choose which to resolve and ignore the rest. [Jacqueline Fine](/card/60401) chooses the other way, the tokens she cancels. Every one of them also has `chaos-reveal-more`. Revealing until a symbol comes up, with no choice of which to resolve ([Katarina Sojka](/card/11069)), is `chaos-reveal-more` and `chaos-ignore-effect`.

### chaos-reveal-manual

The card itself asks you to reveal chaos tokens, outside a skill test's own reveal (e.g. [Voice of Ra](/card/60416)).

The card itself asks to reveal tokens, with no skill test revealing them ([Voice of Ra](/card/60416), [Rod of Carnamagos](/card/10085), [Hypnotic Gaze](/card/02153)). [Jacqueline Fine](/card/60401) works on these as well as on a test's.

### chaos-reveal-another-instead

Cancel or ignore a revealed chaos token and reveal a new one in its place, or resolve a specific token instead (e.g. [Wendy Adams](/card/01005)).

### chaos-reveal-sealed-instead

When a chaos token would be revealed, resolve a token sealed on a card instead of drawing from the bag (e.g. [Favor of the Sun](/card/07272)).

### chaos-seal-token

Seal certain tokens, taking them out of the chaos bag (e.g. [The Chthonian Stone](/card/04030)).

Which ones it can seal, like "Seal (+1 or 0)" on [Misdirection](/card/11043), or tokens of your choice, searched out of the bag ([Protective Incantation](/card/04031), [Unrelenting](/card/07196)).

### chaos-seal-revealed

Seal a token that was revealed, during a skill test or at random from the bag, rather than one you chose (e.g. [Premonition](/card/04199)).

Seal a token that was revealed, during a test ([Dial of Ancients](/card/11046)) or drawn at random from the bag (both Premonitions), rather than one searched out by choice (`chaos-seal-token`).

### chaos-spend-sealed

Release sealed chaos tokens, or return them to the token pool, to pay for or power an effect (e.g. [Shield of Faith](/card/07221)).

Releases sealed tokens or returns them to the pool, as a cost or in an effect ("release a chaos token sealed on it:", "returning 3 sealed [bless] tokens to the token pool"). Sealing them is `chaos-seal-*`.

### chaos-bag-count-condition

Only works or scales based on how many bless or curse tokens are in the chaos bag (e.g. [The Stygian Eye](/card/07263)).

Depends on the number of [bless] or [curse] tokens in the chaos bag ("if there are 10 [curse] tokens in the chaos bag", "X = the number of [bless] tokens in the bag").
