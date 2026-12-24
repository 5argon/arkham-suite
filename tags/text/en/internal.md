# Internal

Sets of tags that other compound tags use in their conditions, named so a condition reads as one idea. They are not for finding cards, but each says what its condition means.

## Compounds

### c-internal-on-a-test-result

What the card does comes with a skill test: it acts on a step of the test or on its result (e.g. [Interrogate](/card/05020)).

A step of a skill test (`timing-skill-*`), success or failure (`skill-test-condition-*`), or the margin (`skill-value-succeed-by-*`, `skill-value-fail-by-*`, `skill-value-margin-adjust`). [Cheap Shot](/card/03194) evades on a success by 2 or more. `c-action-compression-investigate` counts a clue beside such a result as more out of one investigation.

### c-internal-on-a-test

What the card does comes with a skill test, or answers one (e.g. [Lucky!](/card/01580)).

Everything in `c-internal-on-a-test-result`, and the cards that react to a test: after an evasion or an investigation succeeds, after a test fails, or when one would fail ([Lucky!](/card/01580)). `c-testless` leaves these cards out.

### c-internal-paid-by-no-action

The card's effect costs no action: a Fast card, a free, reaction or forced ability, or one that answers a moment of the game (e.g. [Working a Hunch](/card/01537)).

`keyword-fast`, `ability-free`, `ability-reaction`, `ability-forced`, and the event windows, such as `timing-enemy-attacks` and `timing-enters-play` ([Stray Cat](/card/01576) evades with a free ability). `c-action-compression` counts a clue, an evade or a move paid for so as more out of one action.
