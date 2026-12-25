# Parameters

## action

The action it is about. Left out when any action will do.

### action-take-immediate

The action it has to be. A card that names several has the tag once for each. Left out when it can be any action.

### aoo-no-provoke

The action that doesn't provoke attacks of opportunity. Left out when it isn't about one kind of action.

### stats-mod-*

Only for tests of this action. Left out when it works on any test.

### test-*

Only for tests of this action. Left out when it works on any test.

### commit-during-basic-action

The action whose test it is committed to.

### auto-success

The action whose test automatically succeeds. A card that names several has the tag once for each. Left out when it works on any test.

## after

It answers a test that you already passed, instead of helping you with one.

## alongside

The same ability does something else too: [Duke](/card/02014) investigates after the move, [Physical Fitness](/card/60164) heals after it. Left out when the move is all it does, or one choice among others ([Rita Young](/card/05005)).

## alters

What the card treats as different: where you are (`location`), that you're engaged (`engaged`), that locations connect (`connected`), that a card is in your hand (`in-hand`), that it's your turn (`your-turn`), a blank text box (`blank`), a token just revealed (`revealed`), tokens on another card (`tokens`), a token as another (`token`), a value (`value`), or a card as another card (`card`).

## asset

It is an asset that would be defeated, not you.

## at

When it happens: at the end of your turn (`end-of-turn`), the round (`end-of-round`) or the phase (`end-of-phase`), at the start of the next phase (`next-phase`), or at the end of the game (`end-of-game`).

## attack

The bonus is for any attack, not only for this card's own.

## bottom

It goes to the bottom of the deck instead of being shuffled in.

## by

How you are eliminated: `defeat` or `resign`.

## canOnlyBeUsedTo

The only action that the additional action can be used for. Left out when it can be any action.

## cardType

The type that the other card has to be. Left out when the text names no type.

### deck-search-encounter

The type of card it searches the encounter deck for: `enemy`. Left out when it can be any card.

## choice

It is one side of a choice, and the other side needs nothing in play.

## choose

You choose among the tokens revealed, which to resolve or which to cancel. Left out when the card says which.

## cls

The class that the played card has to be.

## comparison

How the `value` is meant: `min` is at least that many, and `max` is at most that many.

### chaos-bag-*

`max` is "up to" that many, so you choose. Left out when the card or the game sets the amount.

### cost-*-spend-resource

`max` is "up to" that many, so you choose. Left out when the card or the game sets the amount.

### condition-*

`min` asks for at least the `value`, and `max` for at most the `value`.

### condition-clue-held

`min` asks for at least the `value`, and `max` for at most the `value`. Left out when the effect grows with each clue.

### condition-hand-size

`min` is better with more cards in your hand, and `max` with fewer. With a `value`, they ask for at least or at most that many.

### enemy-value-remaining-health

`min` asks for at least the `value`, `max` for at most the `value`, and `exact` for that number only.

## conditional

It only happens on a trigger, not whenever the card is played or used.

## connecting

It can also attach to a connecting location.

## copies

How many copies share the slot.

## difficulty

The difficulty of the test. `dynamic` is one that isn't a fixed number, such as an enemy's fight value.

## discardInstead

The asset is discarded instead of exhausted.

## discardPile

It searches the encounter discard pile too.

## double

It doubles the uses that are there, so it does nothing on an asset with none.

## except

The one symbol that it leaves out.

## exhausted

The enemy has to be exhausted.

## exile

The card is exiled instead of discarded.

## from

Where it comes from.

### chaos-bag-replace

The token that leaves the chaos bag.

### cost-discard-card

Where the discarded card comes from: your `hand`, `play`, or `either` of them.

### damage-instead-*

The damage before the change.

### doom-remove

What the doom is removed from.

### stats-mod-add-stat

The skill that is added.

## fromAll

It disengages from every enemy engaged with you at once.

## fromBank

The clue comes from the token bank, not from an investigator.

## implied

It spends sealed tokens without saying the word "seal".

## instead

What it replaces.

### clue-discover-additional-*

`true` when the clue replaces the one at your location, so you don't get more clues. `false` when it is on top of it.

## insteadOf

The skill that is replaced: `use` is the one used instead of it.

## is

What the test's difficulty has to be: `zero`, or `higher-than-base-skill`, higher than your base skill value.

## keyword

The keyword it names.

### enemy-ignore-keyword

The keyword that is ignored.

### play-area-*

A keyword that the played card has to have.

## kind

Physical or mental trauma. Left out when you choose which.

### heal-plus

What the other effect heals more of: "damage", "horror" or both.

## later

The card is played later, not while this one resolves.

## level

The level that the played card has to be.

## loses

The enemy loses the keyword for a while, instead of you ignoring it.

## modifier

Whether the revealed token's modifier is `negative` or `non-negative`.

## named

It only plays the cards that it names or recorded.

## noTest

The clue is discovered without a skill test, on a card that also has one.

## of

Whether the copies are of the card itself (`self`) or of a card you choose (`chosen`).

## on

Whether it changes a `success`, a `fail`, or `any` result.

## only

It can only be played from there, never from your hand.

## optional

The discard is up to you, and the card works without it.

## other

The icons go to another card, not to this one.

## others

It can be another investigator's: the attack on them, or the treachery or encounter card they draw. Left out when it has to be yours.

## ownFight

It is part of this card's own Fight.

## penalty

What happens is bad for you.

## per

Whose limit the card prints: each `investigator`'s, each `location`'s, the `deck`'s, and for `limit-self` also each `asset` or `enemy` it goes on.

## perInvestigator

The number is for each investigator in the game.

## range

How many cards from the top or the bottom of the deck it looks through, or `all` of them.

### commit-other-investigator

Where the other investigator can be: at `your-location`, at a `connecting` one too, or at `any` location.

## reading

It draws from the tarot reading deck.

## refund

It only gives back what this card made you spend.

## reorder

`true` when you choose the order in which the cards go back, and `false` when you can't.

## replenish

It refills up to the number of uses that the asset is printed with, never more.

## resourcesPerPoint

How many resources you need for each +1.

## restrictedToTrait

Only for cards with this trait. Left out when it is for any card.

## reward

What you get for having more classes.

## scope

Who the damage or horror moves between: your own cards (`self`), to another investigator (`cross-investigator`), or away from you (`offload`).

## seal

Sealing a token is one of the things that it answers.

## self

It is only about this card itself.

### recursion-*

The card brings back itself, not another card of that type.

### deal-*

Only your own investigator, never another one.

### timing-take-*

Only damage or horror on this card itself counts, so direct damage or horror never does.

## set

It sets the margin to a number instead of changing it.

## slot

The slot that is ignored.

## source

Where it comes from.

### cost-*-spend-resource

`card` spends the resources on this card, and `either` lets you use those or your own. Left out when you spend your own.

### commit-*

Where the committed card comes from.

### timing-take-*

`enemy-attack` when it only answers an enemy's attack. Left out when the damage or horror can come from anything.

## span

Which of your actions count: those of the `turn`, `round` or `phase`, or those of one `ability`.

## stat

The skill whose test it replaces.

## support

It helps cards of that kind rather than being one.

## supportType

How it helps: it can `place` new tokens on an asset, `move` tokens there from elsewhere, or keep a `pool` on itself that your assets can use.

## target

What it is for.

### action-additional

Who gets the action: you (`self`), or an `investigator` you choose. Left out when it is you.

### action-take-immediate

Who takes the action: you (`self`), or an `investigator` you choose. Left out when it is you.

### doom-*

What the doom is on.

## times

How many times it moves, when more than once: "Move up to 3 times" ([Scout Ahead](/card/08047)) is 3, "Move X times" ([Sled Dog](/card/08127)) is dynamic.

## timing

When it happens: `before`, `when`, `at/if` or `after`. "before" is a "would" window ("When X would occur"), which the rules resolve ahead of "when".

## to

Where it goes.

### chaos-*

The token that takes its place.

### damage-instead-*

The damage after the change.

## token

The token that it names.

### chaos-bag-count-condition

Which tokens are counted. `both` compares the bless and curse tokens in the bag.

### chaos-reveal-token

The tokens that it names. A card that names several has all of them here.

### chaos-seal-token

The tokens that it can seal. `plus-1` is the +1 token, and `any` is a token of your choice.

## toOthers

It helps a test that isn't yours.

## top

The top card of your deck, not one searched out of it.

## totalDamage

The most damage one enemy can take from all of the card's hits: each attack's 1 and its bonuses, and the damage it deals beside them, when every test succeeds and every optional cost is paid. [One-Two Punch](/card/60117) is 3, 1 and then 2. It is dynamic when it depends on another card, on tokens or on how many times you repeat ([Flurry of Blows](/card/10037)). The one total the tags work out, so a search can find a card that hits one enemy for as much as a single big attack.

### action-additional-attack

All of the card's attacks together.

### damage-to-*

The card's attack and this damage together, when both can hit the same enemy ([Cosmic Flame](/card/12071): 2, then 1 more for a charge). Left out when the damage goes to other enemies only or replaces the attack's own.

## trait

The trait that the other card has.

### target-enemy-trait

The trait that the enemy has to have.

### limit-trait

The trait that is limited.

## traits

The traits whose cards can be used to pay.

### investigator-trait-restriction

The investigator needs one of these traits.

## treatAs

The modifier that the token is treated as.

## trigger

The triggered ability that the action is on: `action`, `free` or `reaction`. Left out on events and skills.

## upgrade

The upgrade of a customizable card that gives it this tag. Left out when the card has it without any upgrade.

## use

The skill that is used.

## usesType

The kind of uses it is about, like `ammo` or `charge`.

## value

How much. `dynamic` is an amount that isn't a fixed number, like X or one for each clue you have.

### action-additional

How many additional actions. Left out when it is 1.

### buff-*-health

How much health it adds. `dynamic` is an amount that isn't a fixed number, like X or one for each clue you have.

### buff-*-sanity

How much sanity it adds. `dynamic` is an amount that isn't a fixed number, like X or one for each clue you have.

### chaos-bag-*

How many tokens. `dynamic` is an amount that isn't a fixed number, like X or one for each clue you have.

### chaos-downside-*

How much of it you take or lose.

### clue-*

How many clues. `dynamic` is an amount that isn't a fixed number, like X or one for each clue you have.

### commit-max

How many can be committed to one skill test.

### condition-*

The number that it compares with.

### cost-*-spend-resource

How many resources one use costs. `dynamic` with a `comparison` of `max` is any number that you choose. Without it, the game sets the number.

### cost-add-doom-self

How much doom.

### cost-discount*

How many resources less the card costs. `dynamic` is an amount that isn't a fixed number, like X.

### damage-*

How much damage. `dynamic` is an amount that isn't a fixed number, like X or one for each clue you have.

### deal-*

How much damage or horror. `dynamic` is an amount that isn't a fixed number, like X or one for each clue you have.

### deck-*

How many cards. `dynamic` is a number that isn't fixed, like X.

### deck-draw-fill-hand

The number of cards you draw up to.

### dream-*

How many dreams. `dynamic` is a number that isn't fixed, like X.

### enemy-value-remaining-health

The remaining health that it asks for.

### gain-resource-*

How many resources. `dynamic` is an amount that isn't a fixed number, like X or one for each clue you have.

### hand-*

How many cards. `dynamic` is a number that isn't fixed, like X.

### heal-*

How much it heals. `dynamic` is an amount that isn't a fixed number, like X or one for each clue you have.

### keyword-dreaming

The number after Dreaming.

### location-shroud-reduction

How much lower the shroud is. `dynamic` is an amount that isn't a fixed number, like X or one for each clue you have.

### skill-value-*

The number in "succeed by 2 or more". `dynamic` is one that isn't fixed, like X.

### stats-mod-*

How much is added to the skill value. `dynamic` is an amount that isn't a fixed number, like X or one for each clue you have.

### stats-mod-set-base

What the base skill value becomes.

### test-difficulty-*

How much the difficulty changes. `dynamic` is an amount that isn't a fixed number, like X or one for each clue you have.

### uses-x-*

How many uses it starts with. `dynamic` is a number that isn't fixed, like X.

## valuePerPump

How much is added each time you pay.

## window

It has to happen within this `turn`, `phase` or `round`, or the effect is gone. Left out when it can wait forever.

## withoutExhaust

The enemy doesn't exhaust when you disengage.

## yours

Only for cards that you control, so it doesn't help another investigator.

### deck-search-investigator

You get the card that it finds, not the investigator whose deck it is.

## zone

Where the card is.

### condition-copies

Where the copies have to be.
