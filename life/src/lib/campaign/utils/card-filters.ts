/** Card-data queries behind the card spotlight widgets: filter predicates, the spotlight card sets,
 *  and the derivations those widgets render. */
import {
	BasicAction,
	card as cardUtils,
	CardType,
	Product,
	Slot,
	type Card,
	type CardCode,
	type TestingBasicAction
} from '@5argon/arkham-kohaku';
import { cardByCode, getAllCards } from '$lib/card-data';
import {
	canonCardCode,
	canonInvestigator,
	canonPlayerCards,
	cardClasses,
	PLAYER_CLASSES,
	cardPrintings
} from '$lib/campaign/decks/card-identity';
import { countedDecks, type CountedDecks, type CountSource } from '$lib/campaign/decks/deck-views';
import { hasTag, hasTagIn, hasTagWhere, lacksTag, lacksTagWhere } from './card-tags';
import { bondedAlike, allOf, anyOf, noneOf, oneOf, queried, type CardFilter } from './card-query';
import { isCardTracked } from './ownership';
import type { UsageShare } from '$lib/campaign/decks/card-views';
import type {
	ProfilePayload,
	CardStat,
	CustomizableUsage,
	InsightDeck
} from '$lib/profile/profile-types';

export const isPermanent: CardFilter = queried(
	(c: Card): boolean => c.permanent === true,
	'perm = true'
);
export const isNotPermanent: CardFilter = queried(
	(c: Card): boolean => c.permanent !== true,
	'perm = false'
);
export const isExceptional: CardFilter = queried(
	(c: Card): boolean => c.exceptional === true,
	'ex = true'
);
/** Restricted by investigator trait (On Their Heels → Detective / Hunter / Police / Reporter), unlike
 *  signature cards, which are restricted by investigator. */
const isSpecialist = (c: Card): boolean => (c.restrictions?.trait?.length ?? 0) > 0;
export const isLevel = (level: number): CardFilter =>
	queried((c) => c.xp === level, `lvl == ${level}`);
/** Level `min` to `max`; a card without a level is level 0. */
export const levelBetween = (min: number, max: number): CardFilter =>
	queried(
		(c) => (c.xp ?? 0) >= min && (c.xp ?? 0) <= max,
		min === max ? `lvl == ${min}` : min === 0 ? `lvl <= ${max}` : `lvl >= ${min} & lvl <= ${max}`
	);
export const isMultiClass: CardFilter = queried(
	(c: Card): boolean => cardClasses(c).length > 1,
	'mu = true'
);
export const isSkillCard: CardFilter = queried(
	(c: Card): boolean => c.cardType === CardType.Skill,
	't == "skill"'
);
/** Exiles itself, or can be exiled, as its effect. */
export const isExile: CardFilter = queried((c: Card): boolean => c.exile === true, 'exl = true');
export const isMyriad: CardFilter = queried((c: Card): boolean => c.myriad === true, 'my = true');
/** Has bonded cards for it to search for. */
export const searchesBonded = (c: Card): boolean => (c.bondedCards?.length ?? 0) > 0;
export const isCustomizable: CardFilter = queried(
	(c: Card): boolean => c.customizationOptions !== undefined,
	'cus = true'
);

/** The investigator traits a specialist card allows, lowercased. */
export const specialistTraitsOf = (c: Card): string[] =>
	(c.restrictions?.trait ?? []).map((t) => t.toLowerCase());

/** A card's own traits, lowercased. */
export const traitsOf = (c: Card): string[] => (c.traits ?? []).map((t) => t.toLowerCase());

/** An asset taking this slot. */
export const hasSlot = (...slots: Slot[]): CardFilter =>
	queried(
		(c) => c.cardType === CardType.Asset && (c.slots ?? []).some((s) => slots.includes(s)),
		`t == "asset" & ${oneOf('sl', slots)}`
	);
export const isAlly = hasSlot(Slot.Ally);

/** An asset taking none of these slots, or no slot at all. */
export const lacksSlot = (...slots: Slot[]): CardFilter =>
	queried(
		(c) => c.cardType === CardType.Asset && !(c.slots ?? []).some((s) => slots.includes(s)),
		`t == "asset" & ${noneOf('sl', slots)}`
	);

/** With any of these traits (lowercase). */
export const hasTrait = (...traits: string[]): CardFilter =>
	queried((c) => traitsOf(c).some((t) => traits.includes(t)), oneOf('tr', traits));

/** With none of these traits (lowercase). */
export const lacksTrait = (...traits: string[]): CardFilter =>
	queried((c) => !traitsOf(c).some((t) => traits.includes(t)), noneOf('tr', traits));

/** A card of this type. */
export const ofCardType = (type: CardType): CardFilter =>
	queried((c) => c.cardType === type, oneOf('t', [type]));

/** A card of this type with any of these traits (lowercase). */
export const typeWithTrait = (type: CardType, ...traits: string[]): CardFilter =>
	allOf(ofCardType(type), hasTrait(...traits));

/** With a wild skill icon. */
export const hasWildIcon: CardFilter = queried(
	(c: Card): boolean => (c.skillWild ?? 0) > 0,
	'wd >= 1'
);

/** With this much health or more. */
export const hasHealth = (min: number): CardFilter =>
	queried((c) => (c.health ?? 0) >= min, `hp >= ${min}`);

/** With this much sanity or more. */
export const hasSanity = (min: number): CardFilter =>
	queried((c) => (c.sanity ?? 0) >= min, `sa >= ${min}`);

/** With an ability that is any of these actions. Its BuildQL looks for the bold word in the text, the
 *  way arkham-starter.com's searches do ("<b>Evade", "Fight/Evade", "<b>Engage. Fight.</b>"): close to
 *  the tags, which are read off the same words, but it also finds a card that only names
 *  the action ("a <b>Fight</b> action", "the <b>Fight</b> ability": Telescopic Sight, "Eat lead!",
 *  Marksmanship), and misses an action an upgrade adds (Summoned Servitor), one without the bold word
 *  (Doppelgänger, Hold Up, Beguile) or one its bonded card brings (Miss Doyle). In a query that asks the
 *  tags anyway it says the tag, which finds exactly its cards. */
export const hasAction = (...actions: TestingBasicAction[]): CardFilter =>
	actionFilter(() => true, actions);

/** The same, where a bonded card's action counts only when `scope` takes the bonded card too: an asset
 *  list takes a bonded asset's Fight, not a bonded event's (Ravenous Myconid). */
export const hasActionIn = (
	scope: (c: Card) => boolean,
	...actions: TestingBasicAction[]
): CardFilter => bondedAlike(actionFilter(scope, actions));

const actionFilter = (scope: (c: Card) => boolean, actions: TestingBasicAction[]): CardFilter => {
	const tags = hasTagIn(scope, ...actions.map((action) => `action-bold-${action}`));
	return queried(
		tags,
		`text ?? [${actions.flatMap((action) => [`"<b>${action}"`, `"/${action}"`, `" ${action}.</b>"`]).join(', ')}]`,
		tags.query
	);
};

/** A card of this type that also meets `pred`. */
const ofType = (type: CardType, pred: CardFilter): CardFilter => allOf(ofCardType(type), pred);

/** With the Fast keyword. Its BuildQL is the keyword's own word, which the tag is read off too, and
 *  leaves out a card that only gives fast ("That event gains fast."); it misses fast that only an
 *  upgrade gives (Custom Modifications, Makeshift Trap). In a query that asks the tags anyway it says the
 *  tag. */
export const isFast: CardFilter = queried(
	hasTag('keyword-fast'),
	'text == "fast." & text !== "gains fast."',
	hasTag('keyword-fast').query
);

/** Without the Fast keyword, said the same way. */
export const isNotFast: CardFilter = queried(
	(c) => !isFast(c),
	'(text !== "fast." | text == "gains fast.")',
	lacksTag('keyword-fast').query
);

/** With an [action] ability. Its BuildQL is the icon itself, which the tag is read off at the start of
 *  an ability, and leaves out a card that only names it ("an [action] ability", "its [action] cost":
 *  Quickdraw Holster, Sign Magick). The tag says only that an [action]
 *  ability exists: for the icon a bold action is on, ask its `trigger` (Luger P08's Fight is on a free one). In a
 *  query that asks the tags anyway it says the tag. */
export const hasActionAbility: CardFilter = queried(
	hasTag('ability-triggered-action'),
	'text == "[action]" & text !?? ["an [action]", "its [action]"]',
	hasTag('ability-triggered-action').query
);

export const isFastEvent = ofType(CardType.Event, isFast);

/** An asset whose own ability makes a skill test: a Fight, Investigate or Evade on it, or a test it
 *  initiates (Shrivelling, Rite of Seeking). A basic action taken through it is no test on it. */
export const assetWithSkillTest = ofType(
	CardType.Asset,
	hasTag('c-test-action', 'c-test-initiate')
);

/** Two or more icons that count for one skill, a wild counting for each: two of a skill, two wilds, or
 *  a wild beside any other icon. */
export const hasTwoEffectiveIcons: CardFilter = queried(
	(c) =>
		[c.skillWillpower, c.skillIntellect, c.skillCombat, c.skillAgility].some(
			(icons) => (icons ?? 0) + (c.skillWild ?? 0) >= 2
		),
	'wp >= 2 | in >= 2 | cb >= 2 | ag >= 2 | wd >= 2 | (wd >= 1 & (wp >= 1 | in >= 1 | cb >= 1 | ag >= 1))'
);

/** An asset with an [action] ability. */
export const assetWithActionAbility = ofType(CardType.Asset, hasActionAbility);

/** An asset whose [action] ability costs more than the action and its own uses: exhausting or discarding
 *  itself, or resources (Scrying, Knife). Not one that only spends its uses (Shrivelling). */
export const actionAssetWithOtherCost = allOf(
	assetWithActionAbility,
	hasTag('cost-action-exhaust-self', 'cost-action-discard-self', 'cost-action-spend-resource')
);

/** An event with an ability that is this action, its own or a bonded event's. */
export const eventWithAction = (action: TestingBasicAction): CardFilter =>
	ofType(CardType.Event, hasActionIn(ofCardType(CardType.Event), action));

/** An asset with an ability that is any of these actions, its own or a bonded asset's. */
export const assetWithAction = (...actions: TestingBasicAction[]): CardFilter =>
	ofType(CardType.Asset, hasActionIn(ofCardType(CardType.Asset), ...actions));

const isSpellAsset = (c: Card) => c.cardType === CardType.Asset && traitsOf(c).includes('spell');

/** A Spell asset with an ability that is any of these actions, its own or a bonded Spell asset's (not
 *  Eyes of Valusia's Blade of Yoth). */
export const spellAssetWithAction = (...actions: TestingBasicAction[]): CardFilter =>
	ofType(CardType.Asset, allOf(hasTrait('spell'), hasActionIn(isSpellAsset, ...actions)));

/** One of these actions among Spell assets, for a list already of them. */
export const spellAssetAction = (...actions: TestingBasicAction[]): CardFilter =>
	hasActionIn(isSpellAsset, ...actions);

const isSpellEvent = (c: Card) => c.cardType === CardType.Event && traitsOf(c).includes('spell');

/** A Spell event that is any of these actions, its own or a bonded Spell event's. */
export const spellEventWithAction = (...actions: TestingBasicAction[]): CardFilter =>
	ofType(CardType.Event, allOf(hasTrait('spell'), hasActionIn(isSpellEvent, ...actions)));

/** One of these actions among Spell events, for a list already of them. */
export const spellEventAction = (...actions: TestingBasicAction[]): CardFilter =>
	hasActionIn(isSpellEvent, ...actions);

/** Whether the printed resource cost is from `min` to `max`; a card with no cost, or X, never is. */
export const costsBetween = (min: number, max: number): CardFilter =>
	queried(
		(c) => typeof c.cost === 'number' && c.cost >= min && c.cost <= max,
		[`co >= ${min}`, ...(Number.isFinite(max) ? [`co <= ${max}`] : [])].join(' & ')
	);

export const healsDamage = hasTag('c-heal-damage');

export const healsHorror = hasTag('c-heal-horror');

/** Heals damage or horror. */
export const healsAny = anyOf(healsDamage, healsHorror);

/** Heals damage from an investigator or an [[Ally]] asset, what Vincent Lee's ability answers. A card
 *  healing only itself counts when it is an Ally (Guard Dog's own), not otherwise (Spiritual Resolve). */
export const healsDamageFromInvestigatorOrAlly = anyOf(
	hasTag('heal-damage-you', 'heal-damage-investigator', 'heal-damage-ally'),
	allOf(hasTag('heal-damage-self'), hasTrait('ally'))
);

/** Heals damage from an investigator: you or another one, not an asset taking it for them. */
export const healsInvestigatorDamage = hasTag('heal-damage-you', 'heal-damage-investigator');

/** Heals horror from an investigator or an [[Ally]] asset, what Carolyn Fern's abilities answer. A card
 *  healing only itself counts when it is an Ally (Peter Sylvestre), not otherwise (Precious Memento). */
export const healsHorrorFromInvestigatorOrAlly = anyOf(
	hasTag('heal-horror-you', 'heal-horror-investigator', 'heal-horror-ally'),
	allOf(hasTag('heal-horror-self'), hasTrait('ally'))
);

/** Rewarded after an enemy is evaded (Pickpocketing), any way or by a successful evasion. */
export const isEvadePayoff = hasTag('c-evade-payoff');

/** Rewarded after any evade, an automatic one too, as another test's ST.7 result (Pickpocketing,
 *  Dirty Fighting, Covert Ops). */
export const isAnyEvadePayoff = hasTag('timing-evade-enemy');

/** Rewarded only after a successful evasion attempt, at ST.6 (Sticky Fingers, Belly of the Beast); an
 *  automatic evade is no successful one. */
export const isSuccessfulEvadePayoff = hasTag('timing-successfully-evade-enemy');

/** A Fight that costs an action, which an extra action only for fighting can be spent on: an asset's
 *  [action] Fight, or a Fight on no icon of its own (an upgrade's form, Hyperphysical Shotcaster) on a card
 *  with an [action] ability. Not a free or reaction triggered Fight (Luger P08, Garrote Wire, Service Revolver,
 *  Obscure). */
export const fightAssetForAction = allOf(
	ofCardType(CardType.Asset),
	anyOf(
		hasTagWhere('action-bold-fight', { trigger: 'action' }),
		allOf(hasTagWhere('action-bold-fight', { trigger: '' }), hasActionAbility)
	)
);

/** The same for an event: a Fight event played with an action, not a Fast one (Counterpunch). */
export const fightEventForAction = allOf(
	ofCardType(CardType.Event),
	hasAction(BasicAction.Fight),
	isNotFast
);

/** With a bold Engage, said as the bold word the way `hasAction` is: it also finds a card that only
 *  names it (Riot Whistle's "used to <b>engage</b>"). */
const engages = hasTag('action-bold-engage');
const hasEngageAbility: CardFilter = queried(
	engages,
	'text ?? ["<b>engage", "/engage"]',
	engages.query
);

/** An Engage that costs an action: an asset's [action] Engage, or an Engage event that isn't Fast
 *  (Righteous Hunt). */
export const engageForAction = allOf(
	hasEngageAbility,
	anyOf(
		allOf(ofCardType(CardType.Asset), hasActionAbility),
		allOf(ofCardType(CardType.Event), isNotFast)
	)
);

/** Gets better for each action taken or spent on it (Pay Day, Center Stage, Chicago Typewriter); not
 *  one that gets worse (Take the Initiative). */
export const isActionCountPayoff = hasTagWhere('condition-actions', { penalty: '' });

/** Gets better for each action performed this turn, round or phase (Pay Day, Calculated Risk; Center Stage counts actions spent), which more
 *  actions than spent pay into (Grappling Hook); not for actions spent on it (Chicago Typewriter). */
export const isActionsPerformedPayoff = hasTagWhere('condition-actions', {
	penalty: '',
	span: { not: 'ability' }
});

/** No ability of its own, nor of a card it brings into play: an event that does what it does when
 *  played, not later through an ability once attached (Power Word's commands, Transmogrify's
 *  reaction) or through its bonded card (Seal of the Elders' Servant of Brass), nor when drawn (a
 *  Dilemma's revelation). */
const actsWhenPlayed = lacksTag(
	'ability-triggered-action',
	'ability-triggered-free',
	'ability-triggered-reaction',
	'ability-forced',
	'ability-revelation'
);

/** An event that attaches to your location (Barricade, Shortcut (2), Doppelgänger). */
export const attachesToLocationEvent = allOf(ofCardType(CardType.Event), hasTag('attach-location'));

/** An event that discovers clues at your location when played (Working a Hunch, Drawn to the
 *  Flame). */
export const discoversClueEvent = allOf(
	ofCardType(CardType.Event),
	hasTag('clue-discover-your-location'),
	actsWhenPlayed
);

/** Not a Dilemma, an event resolved when drawn and never played (Predator or Prey): no action plays it,
 *  and nothing plays it from elsewhere. */
export const isPlayedEvent = allOf(ofCardType(CardType.Event), lacksTrait('dilemma'));

/** An event that already reaches a connecting location when played: an enemy, an investigator or a
 *  clue there, moving to it or moving someone ("Get over here!", Shortcut), or attaching there (Lure (2)).
 *  Not one that reaches any location anyway
 *  (Astral Travel), nor a Dilemma, which is never played. */
export const reachesConnectingEvent = allOf(
	isPlayedEvent,
	anyOf(
		hasTag(
			'target-enemy-connecting-location',
			'target-investigator-connecting-location',
			'clue-discover-connecting-location',
			'damage-to-enemy-connecting-location',
			'location-move-investigator-self',
			'location-move-investigator-any',
			'action-bold-move'
		),
		hasTagWhere('attach-location', { connecting: true })
	),
	lacksTag('remote-move', 'remote-investigate', 'remote-play-event'),
	// Where an event attaches is decided when it is played, so one attached to a location keeps its
	// abilities' reach from there (Shortcut (2)).
	anyOf(actsWhenPlayed, hasTag('attach-location'))
);

/** Cares about any symbol token, which [bless] and [curse] tokens are too, and not to its cost (Eldritch
 *  Whispers, Read the Signs; not Mask of Silenus, which takes horror for one). */
const worksWithAnySymbol = hasTagWhere('chaos-reveal-token-symbol', { penalty: '' });

/** Works with [bless] tokens: adds, removes, seals or pays them off (`c-bless`), or any symbol token, or a
 *  token with a non-negative modifier, which a [bless] token's +2 is (.35 Winchester under the taboo list). */
export const worksWithBless = anyOf(
	hasTag('c-bless'),
	worksWithAnySymbol,
	hasTagWhere('chaos-reveal-token-modifier', { modifier: 'non-negative' })
);

/** Works with [curse] tokens: adds, removes, seals or pays them off (`c-curse`), or any symbol token, or a
 *  token with a negative modifier, which a [curse] token's -2 is (Nautical Prowess). */
export const worksWithCurse = anyOf(
	hasTag('c-curse'),
	worksWithAnySymbol,
	hasTagWhere('chaos-reveal-token-modifier', { modifier: 'negative' })
);

/** Discovers clues: at your location, a connecting one or any, or more than an investigation's own. */
export const discoversClues = hasTag('c-discover-clue');

/** Discovers clues without an action that provokes attacks of opportunity, so while engaged: a Fast
 *  event (Working a Hunch), an action that says it doesn't (Scene of the Crime), or a Fight, Evade or
 *  Parley, which never do (Interrogate). */
export const discoversCluesWhileEngaged = allOf(
	discoversClues,
	anyOf(
		allOf(ofCardType(CardType.Event), isFast),
		hasTag('aoo-no-provoke'),
		hasAction(BasicAction.Fight, BasicAction.Evade, BasicAction.Parley)
	)
);

/** Wants an enemy around: better with one at your location (Scene of the Crime) or an exhausted one
 *  (Clean Sneak, Kymani Jones's elder sign), keeps one engaged (String Along) or exhausted (Handcuffs),
 *  or brings one engaged with you from the encounter deck (Kicking the Hornet's Nest). */
export const wantsEnemyAround = anyOf(
	hasTag(
		'location-enemy-exist',
		'enemy-engage-stay',
		'enemy-does-not-ready',
		'target-enemy-exhausted'
	),
	allOf(hasTag('deck-search-encounter'), hasTag('enemy-engage-with-you'))
);

/** A skill that acts when committed or on the reveal (ST.2, ST.3): Unrelenting, Eldritch Whispers. Not
 *  one committed after the reveal (Timely Intervention), which has done nothing yet when it comes back, nor
 *  one whose prediction pays off when the test ends (Prescient). */
export const skillActsOnCommitOrReveal = allOf(
	ofCardType(CardType.Skill),
	hasTag('timing-skill-st2-commit-cards', 'timing-skill-st3-reveal-chaos-token'),
	lacksTag('chaos-predict', 'commit-after-reveal')
);

/** A skill with something more if the test succeeds or fails, or by how much (Deduction, Take Heart), or
 *  that ignores a token's effect on it (Defiance). */
export const skillWithResultBonus = allOf(
	ofCardType(CardType.Skill),
	hasTag(
		'chaos-ignore-effect',
		'skill-test-condition-successful',
		'skill-test-condition-fail',
		'skill-test-condition-successful-during-an-attack',
		'skill-test-condition-successful-during-an-evade',
		'skill-value-succeed-by-dynamic',
		'skill-value-succeed-by-or-more',
		'skill-value-succeed-by-exactly',
		'skill-value-fail-by-dynamic',
		'skill-value-fail-by-or-less',
		'skill-value-fail-by-or-more',
		'skill-value-fail-by-exactly'
	)
);

/** Played from hand for resources, an X cost too, or by Dreaming: not a Revelation nor a copy of
 *  another card, which have no cost (Making Preparations, Eidetic Memory). */
const playedFromHand = anyOf(
	queried((c) => typeof c.cost === 'number', 'co != null'),
	hasTag('keyword-dreaming')
);

/** An event to play whenever it turns up: no window to wait for, and no enemy, clue, treachery, asset
 *  of yours in play or doom on your card to act on (Emergency Cache, Will to Survive, Keep Faith). Not
 *  one played only from another zone (A Glimmer of Hope), nor Moonlight Ritual. */
export const isUnconditionalEvent = allOf(
	ofCardType(CardType.Event),
	playedFromHand,
	lacksTag('timing-play-when', 'c-enemy-handling', 'c-clue-handling', 'c-asset-handling'),
	lacksTagWhere('discard-treachery-in-play', { choice: '' }),
	lacksTagWhere('play-area-play-from-discard', { only: true }),
	lacksTagWhere('doom-remove', { from: 'own-card' })
);

/** Costs discarding cards from your hand (Cornered, Idol of Xanatos), or from your hand or play
 *  (Act of Desperation); not an asset you control (Sacrifice, Explosive Ward). */
export const discardsFromHand = hasTagWhere(
	'cost-discard-card',
	{ from: 'hand' },
	{ from: 'either' }
);

/** Plays, puts into play or commits another card from the discard pile (A Chance Encounter, De Vermis
 *  Mysteriis, Gift of Nodens), where `playsItselfFromDiscard` is the card itself. */
export const playsOtherFromDiscard = anyOf(
	hasTag('play-area-into-play-from-discard'),
	hasTagWhere('commit-from-non-hand', { source: 'discard', self: { not: true } }),
	hasTagWhere('play-area-play-from-discard', { self: { not: true } })
);

/** Plays itself from the discard pile, or commits itself from it (Improvised Weapon, Winging It,
 *  Persistence): no other card. */
export const playsItselfFromDiscard = anyOf(
	hasTagWhere('play-area-play-from-discard', { self: true }),
	hasTagWhere('commit-from-non-hand', { source: 'discard', self: true })
);

/** Brings cards back out of the discard pile, to hand, deck or play, or plays them from there (Scrounge
 *  for Supplies, Resourceful, A Chance Encounter). Not one that brings back only the cards it names (Miss
 *  Doyle's Hope, Zeal and Augur). */
export const returnsFromDiscard = anyOf(
	hasTag(
		'discard-pile-to-hand',
		'discard-pile-to-deck',
		'recursion-asset',
		'recursion-event',
		'recursion-play-from-discard'
	),
	hasTagWhere('play-area-into-play-from-discard', { named: '' })
);

/** Rewarded for discarding from hand: after you discard (Lawrence Carlisle, Moonstone), or using itself
 *  from hand by discarding it (Anchor Chain). */
export const isDiscardPayoff = anyOf(
	hasTag('timing-discard-from-hand'),
	hasTagWhere('action-trigger-from-hand', { discardInstead: true })
);

/** Rewarded after a successful investigation, at ST.6 (Dr. Milan Christopher, Scavenging). */
export const isSuccessfulInvestigationPayoff = hasTag('timing-successfully-investigate');

/** Evades: a bold Evade, or taking an evade action without one (Grappling Hook, Discipline). */
export const performsEvade = anyOf(
	hasAction(BasicAction.Evade),
	hasTagWhere('action-take-immediate', { action: 'evade' })
);

/** Leaves an enemy exhausted: evades it, with an evade action or automatically (Cheap Shot after its
 *  attack, Stray Cat), or exhausts it (Bolas). */
export const evadesOrExhaustsEnemy = anyOf(performsEvade, hasTag('auto-evade', 'enemy-exhaust'));

/** Places 1 of your clues on your location, as an effect or a cost (Forewarned, Quick Study); not one
 *  from the token bank, nor several at once. */
export const placesOwnClue = hasTag('c-clue-drop');

/** Rewarded after you place clues on a location (Research Notes, Press Pass). */
export const isClueDropPayoff = hasTag('timing-place-clue');

/** The clue dropping archetype: drops 1 of your clues (`placesOwnClue`), or pays off dropping them
 *  (Research Notes, Press Pass). */
export const isClueDropping = hasTag('c-clue-drop', 'timing-place-clue');

/** Leaves play by its own text: discards itself (`c-discards-itself`), or goes back to your hand or deck
 *  itself (Magnifying Glass), not another card (Survival Technique). */
export const leavesPlayItself = anyOf(
	hasTag('c-discards-itself'),
	hasTagWhere(['play-area-to-hand', 'play-area-to-deck'], { self: true })
);

/** Of none of these classes; a multi-class card of one of them is of it. */
export const lacksClass = (...classes: string[]): CardFilter =>
	queried((c) => !cardClasses(c).some((x) => classes.includes(x)), noneOf('cls', classes));

/** An event that costs 0 resources. */
export const isZeroCostEvent = allOf(ofCardType(CardType.Event), costsBetween(0, 0));

/** Pumps a stat with your resources (Streetwise), unlike one of Edge of the Earth's talents that three
 *  classes share, which brings its own. */
const pumpsOwnResources = allOf(hasTag('stats-mod-pump-resource'), lacksTag('cost-pay-for'));

/** Spends a lot of resources from your pool: an ability, committing a card, or an effect that spends 3 or more
 *  at once, or as many as you choose (Lola Santiago's X, Dalkura's 1-5, "Watch this!"'s up to 3), not with
 *  tokens on the card (evidence), nor one that gains it all back (High Roller); a stat pumped
 *  with them (Streetwise); or an event costing 5 or more (Name Your Price). */
export const isBigSpending = anyOf(
	allOf(
		hasTagWhere(
			[
				'cost-free-spend-resource',
				'cost-reaction-spend-resource',
				'cost-action-spend-resource',
				'cost-commit-spend-resource',
				'cost-effect-spend-resource'
			],
			{ source: { not: 'card' }, value: { atLeast: 3 } },
			{ source: { not: 'card' }, value: 'dynamic' }
		),
		// Gaining it all back is no spending (High Roller).
		lacksTagWhere('gain-resource-you', { refund: true })
	),
	pumpsOwnResources,
	allOf(ofCardType(CardType.Event), costsBetween(5, Infinity))
);

/** Its succeed by is on another kind of test: a Fight, Evade or Parley ability, a success that only
 *  counts while attacking or evading, an evade trigger, a skill added only to an attack (Double Team),
 *  damage, or a test of its own. */
const notOnOtherTest = allOf(
	lacksTag(
		'action-bold-fight',
		'action-bold-evade',
		'action-bold-parley',
		'skill-test-condition-successful-during-an-attack',
		'skill-test-condition-successful-during-an-evade',
		'timing-evade-enemy',
		'timing-successfully-evade-enemy',
		'damage-plus',
		'c-test-initiate'
	),
	lacksTagWhere(
		'stats-mod-add-stat',
		{ action: 'fight' },
		{ action: 'evade' },
		{ action: 'parley' }
	)
);
const isNotSkill: CardFilter = queried((c) => c.cardType !== CardType.Skill, 't !== "skill"');
const hasIntellectIcon: CardFilter = queried((c) => (c.skillIntellect ?? 0) > 0, 'int >= 1');
/** Succeed By that an investigation can use: on an investigation of its own or an investigation
 *  trigger, or a general one. A skill needs an [intellect] or wild icon to go on one, or to commit to any
 *  test (not Overpower, nor Switchblade's Fight). */
export const isInvestigationSucceedBy = allOf(
	hasTag('c-succeed-by'),
	anyOf(hasTag('action-bold-investigate', 'timing-successfully-investigate'), notOnOtherTest),
	anyOf(isNotSkill, hasIntellectIcon, hasWildIcon, hasTag('commit-any-test'))
);

/** Its succeed by is on a test other than an evasion: a Fight, Investigate or Parley ability, a success
 *  that only counts while attacking, an investigation trigger, a skill added only to an attack or an
 *  investigation (Double Team), damage, or a test of its own. */
const notOnNonEvadeTest = allOf(
	lacksTag(
		'action-bold-fight',
		'action-bold-investigate',
		'action-bold-parley',
		'skill-test-condition-successful-during-an-attack',
		'timing-successfully-investigate',
		'damage-plus',
		'c-test-initiate'
	),
	lacksTagWhere('stats-mod-add-stat', { action: 'fight' }, { action: 'investigate' })
);
const hasAgilityIcon: CardFilter = queried((c) => (c.skillAgility ?? 0) > 0, 'ag >= 1');
/** Succeed By that an evasion attempt can use: on an evade of its own, or a general one. A skill needs an
 *  [agility] or wild icon to go on one, or to commit to any test (not Deduction, nor Scavenging's
 *  investigation). */
export const isEvasionSucceedBy = allOf(
	hasTag('c-succeed-by'),
	anyOf(
		hasTag(
			'action-bold-evade',
			'skill-test-condition-successful-during-an-evade',
			'timing-evade-enemy',
			'timing-successfully-evade-enemy'
		),
		notOnNonEvadeTest
	),
	anyOf(isNotSkill, hasAgilityIcon, hasWildIcon, hasTag('commit-any-test'))
);

/** The symbol tokens a card can seal away from the bag. */
const SEALABLE = ['auto-fail', 'skull', 'cultist', 'tablet', 'elder-thing'] as const;

/** Changes which chaos token is revealed, so a sought one turns up more often: reveals more or another
 *  instead, resolves a chosen one, or seals symbol tokens away (not the sought one). For an elder sign,
 *  also one resolving a sealed token instead (Favor of the Sun), which can't be a skull. Not one that
 *  only cancels or ignores a token, nor one that only knows it ahead (Crystal Pendulum). */
const manipulatesTokens = (sought: 'skull' | 'elder-sign'): CardFilter =>
	anyOf(
		hasTag(
			'chaos-reveal-more',
			'chaos-reveal-another-instead',
			...(sought === 'elder-sign' ? ['chaos-reveal-sealed-instead'] : []),
			'chaos-seal-revealed'
		),
		hasTagWhere(
			'chaos-seal-token',
			{ token: 'any' },
			...SEALABLE.filter((token) => token !== sought).map((token) => ({ token }))
		)
	);

/** Turns up a skull more often (Olive McBride, Premonition), or treats a token as one (Curse of Aeons). */
export const findsSkull = anyOf(
	manipulatesTokens('skull'),
	hasTagWhere('chaos-treat-token-as', { to: 'skull' })
);

/** Turns up an elder sign more often (Olive McBride, Premonition); forcesElderSign has the cards that make
 *  one. Not one whose new token can't be an elder sign (Nkosi Mabati). */
export const findsElderSign = allOf(
	manipulatesTokens('elder-sign'),
	lacksTagWhere('chaos-reveal-token-symbol', { except: 'elder-sign' })
);

/** Rewarded when a skull is revealed, alone or among the other symbols (Song of the Dead, Ritual
 *  Candles). */
export const isSkullPayoff = allOf(
	hasTag('chaos-reveal-payoff'),
	hasTagWhere('chaos-reveal-token', { token: 'skull' })
);

/** An asset with an ability that exhausts it (Duke, Olive McBride), for one that readies it. Not one
 *  played under another investigator's control (Solemn Vow), nor one removed from the game as it
 *  exhausts (Bianca "Die Katz"). */
export const isSelfExhaustingAsset = allOf(
	ofCardType(CardType.Asset),
	hasTag('c-cost-exhaust-self'),
	lacksTag('remove-from-game-self', 'control-transfer-asset')
);

/** The kinds of printed uses, "Uses (X …)". */
const USES_STARTING = [
	'ammo',
	'charge',
	'supply',
	'secret',
	'evidence',
	'offering',
	'resource',
	'inspiration',
	'try',
	'key',
	'lock',
	'leyline',
	'durability',
	'renown',
	'rumor',
	'aether',
	'shell',
	'arrow',
	'time',
	'lead'
].map((kind) => `uses-x-${kind}`);

/** Enters play with uses on it: not one that starts with none (Decorated Skull, Old Shotgun). */
export const startsWithUses = allOf(hasTag('c-uses'), lacksTagWhere(USES_STARTING, { value: 0 }));

/** An asset worth playing again: one that can be defeated, with health or sanity (not an ally), or one
 *  whose uses playing it again renews (Canteen, and an ally like Venturer); not one that replenishes
 *  them itself each round (Prophetic), nor one that starts with none (Old Shotgun). */
export const isExpendableAsset = allOf(
	ofCardType(CardType.Asset),
	anyOf(
		allOf(lacksTrait('ally'), anyOf(hasHealth(1), hasSanity(1))),
		allOf(startsWithUses, lacksTagWhere('uses-replenish', { conditional: false }))
	)
);

/** An asset that puts itself in the discard pile: discarding itself for its ability (Beat Cop), when its
 *  uses run out (Schoffner's Catalogue, Hunter's Instinct), or after its effect. */
export const isSelfDiscardingAsset = allOf(
	ofCardType(CardType.Asset),
	hasTag('c-discards-itself', 'c-cost-discard-self')
);

/** An ally worth its price: health and sanity together at least twice its cost (Guard Dog's 6 for 3), a
 *  missing one counting 0 (Guiding Spirit's 3 sanity for 1). One costing X, or one that can't be played
 *  (Dreaming), has no cost to compare. On arkham.build a missing number makes the whole sum missing, so
 *  the query asks each case. */
export const isValueAlly: CardFilter = allOf(
	typeWithTrait(CardType.Asset, 'ally'),
	queried(
		(c) => typeof c.cost === 'number' && (c.health ?? 0) + (c.sanity ?? 0) >= 2 * c.cost,
		'co >= 0 & (hp + sa >= co * 2 | hp = null & sa >= co * 2 | sa = null & hp >= co * 2)'
	)
);

/** Makes the chaos token an elder sign: treats one as it (Eucatastrophe, Seal of the Elder Sign),
 *  resolves its effect on top (Evanescent Ascension, which Miracle Wish brings), or resolves an elder sign
 *  sealed for it (The Codex of Ages). Not one that seals it away (Crystalline Elder Sign). */
export const forcesElderSign = anyOf(
	hasTagWhere('chaos-treat-token-as', { to: 'elder-sign' }),
	hasTagWhere('chaos-resolve-additional', { token: 'elder-sign' }),
	allOf(
		hasTagWhere('chaos-seal-token', { token: 'elder-sign' }),
		hasTag('chaos-reveal-sealed-instead')
	)
);

/** An asset, ally or not, with 2 or more health or 2 or more sanity (Bulletproof Vest, Key of Ys). */
export const isToughAsset = allOf(ofCardType(CardType.Asset), anyOf(hasHealth(2), hasSanity(2)));

/** Keeps you from being defeated: stops an attack (Dodge, Counterattack), or cancels or ignores damage
 *  or horror (Perseverance, "I've had worse…", Deny Existence). Not healing, which undoes them, nor
 *  tanking, which brings others' attacks and damage onto you even when it cancels some ("Get behind
 *  me!"). */
export const preventsDefeat = allOf(
	hasTag('c-attack-mitigation', 'cancel-damage', 'cancel-horror', 'ignore-damage', 'ignore-horror'),
	lacksTag('c-tank')
);

/** Deals you damage or horror: as a cost (Ward of Protection, Smoking Pipe), or on a chaos token. */
export const hurtsYourself = hasTag('c-self-damage', 'c-self-horror');

/** A result with no skill test, whatever your skills (Sneak Attack, Stray Cat, Lola Santiago). The tags
 *  leave out an effect during skill test timing, as the rules have it part of the test (Cheap Shot's
 *  evade in ST.7, Toe to Toe's automatic success), and one waiting on a test's result. */
export const isTestless = hasTag('c-testless');

/** A Spell card of this type an extra action for Spells can go to: played with an action (without
 *  Fast, nor Permanent, which is never played), or with an [action] ability to activate, an event's once
 *  it is in play too (Power Word). */
const spellForAction = (type: CardType): CardFilter =>
	allOf(
		ofCardType(type),
		hasTrait('spell'),
		anyOf(hasActionAbility, allOf(isNotFast, isNotPermanent))
	);

/** A Spell event it can play or activate. Not a Fast one with nothing to activate (Ward of Protection). */
export const isSpellEventForAction = spellForAction(CardType.Event);

/** A Spell asset it can play or activate (Shrivelling, Scrying). */
export const isSpellAssetForAction = spellForAction(CardType.Asset);

/** A Spell card an extra action for Spells can go to; not a skill, which is committed. */
export const usesSpellAction = anyOf(isSpellEventForAction, isSpellAssetForAction);

/** An asset that can take damage or horror: with health or sanity. */
export const isSoakAsset = allOf(ofCardType(CardType.Asset), anyOf(hasHealth(1), hasSanity(1)));

/** An asset whose health and sanity add up to 4 or more, a missing one counting 0 (Guard Dog's 3 and
 *  1, Bulletproof Vest's 4). On arkham.build a missing number makes the sum missing, so the query asks
 *  each case. */
export const soaksFourOrMore = allOf(
	ofCardType(CardType.Asset),
	queried(
		(c) => (c.health ?? 0) + (c.sanity ?? 0) >= 4,
		'hp + sa >= 4 | hp = null & sa >= 4 | sa = null & hp >= 4'
	)
);

/** Does something of its own when a card is defeated (Rookie Cop, Bodyguard, Decorated Skull after an
 *  Ally asset), or for each asset its effect defeats (Wrong Place, Right Time). Not one that exiles itself
 *  on defeat (Leather Coat), nor one that only shuffles itself back (Improvised Shield). */
export const paysOffDefeat = anyOf(
	allOf(
		hasTag('timing-defeated'),
		lacksTagWhere('exile', { self: true }),
		lacksTagWhere('play-area-to-deck', { self: true })
	),
	hasTag('condition-assets-defeated')
);

/** Wants a big resource pool (\`c-big-money\`), or is exiled unless the pool ends big (Unscrupulous
 *  Loan). */
export const isBigMoney = anyOf(
	hasTag('c-big-money'),
	allOf(
		hasTagWhere('condition-resource', { comparison: 'max' }),
		hasTagWhere('exile', { self: true })
	)
);

/** Gains resources, for you or an investigator you choose (`c-gain-resource`). Not a refund of what the
 *  card spent (High Roller), nor a discount or a play at no cost, which Economy has too. */
export const gainsResources = hasTag('c-gain-resource');

/** Makes a card cheaper: a discount, a play at no cost, or paying from a card's stored resources. Not a
 *  card playing only itself or its copy at no cost (Easy Mark, Tristan Botley). */
export const givesDiscount = anyOf(
	hasTag('cost-discount', 'cost-pay-for'),
	hasTagWhere('play-area-play-ignoring-cost', { self: { not: true } })
);

/** A skill bonus that is always on, conditions or not (Dario El-Amin), not one only during an action
 *  (Magnifying Glass). */
export const givesPassiveBoost = hasTagWhere(
	[
		'stats-mod-boost-constant-combat',
		'stats-mod-boost-constant-agility',
		'stats-mod-boost-constant-intellect',
		'stats-mod-boost-constant-willpower',
		'stats-mod-boost-constant-any'
	],
	{ action: '' }
);

let _revisedCoreLevels: Map<string, Set<number>> | null = null;
/** Each Revised Core Set player card's name, with the levels the box prints it at. */
function revisedCoreLevels(): Map<string, Set<number>> {
	if (_revisedCoreLevels) return _revisedCoreLevels;
	const levels = new Map<string, Set<number>>();
	for (const c of canonPlayerCards()) {
		if (c.product !== Product.RevisedCoreSet || typeof c.xp !== 'number') continue;
		const set = levels.get(c.name) ?? new Set<number>();
		set.add(c.xp);
		levels.set(c.name, set);
	}
	return (_revisedCoreLevels = levels);
}

/** An upgrade of a Revised Core Set card from another product, at a level the box doesn't print:
 *  Dodge (2), Lucky! (3), but not Lucky! (2), which comes in the box. */
export const upgradesRevisedCoreCard: CardFilter = (c) => {
	if (c.product === Product.RevisedCoreSet || typeof c.xp !== 'number') return false;
	const levels = revisedCoreLevels().get(c.name);
	return !!levels && c.xp > Math.min(...levels) && !levels.has(c.xp);
};

/** The tags whose `cardType` says which type of card they work with: playing one, putting one into
 *  play, reacting to one being played, or caring about a trait of that type ("[[Spell]] event"). */
const CARD_TYPE_TAGS = [
	'play-area-play-from-hand',
	'play-area-play-from-deck',
	'play-area-play-from-discard',
	'play-area-into-play-from-hand',
	'play-area-into-play-from-deck',
	'play-area-into-play-from-discard',
	'play-area-play-from-other-zone',
	'play-area-play-ignoring-cost',
	'timing-play-card',
	...[
		'tome',
		'firearm',
		'melee',
		'ranged',
		'spell',
		'insight',
		'tactic',
		'relic',
		'spirit',
		'practiced',
		'innate',
		'illicit',
		'supply',
		'weapon',
		'science',
		'ally',
		'trick',
		'item',
		'fortune',
		'charm',
		'armor',
		'tool',
		'talent',
		'tarot',
		'upgrade'
	].map((trait) => `trait-support-${trait}`)
];

/** Works with cards of this type, by a tag that names the type. */
const namesCardType = (cardType: 'asset' | 'event' | 'skill'): CardFilter =>
	hasTagWhere(CARD_TYPE_TAGS, { cardType });

/** Works with other assets: on one in play (Trusted, Tool Belt), bringing one back from the discard
 *  pile (Scavenging), more slots for them (Bandolier, Astral Mirror) or a kind of them taking none
 *  (Detective's Colt 1911s), or playing, fetching or caring about a kind of asset (Prepared for the
 *  Worst). Not a card giving itself away (Hatchet), sharing or freeing its own slot (Sled Dog,
 *  Sacrificial Doll), or coming back itself (Improvised Shield). */
export const supportsAssets = anyOf(
	hasTag('c-asset-handling', 'buff-asset-health', 'buff-asset-sanity', 'c-additional-slot'),
	hasTagWhere('recursion-asset', { self: '' }),
	hasTagWhere('slot-ignore', { restrictedToTrait: { not: '' } }),
	namesCardType('asset')
);

/** Works with other events: bringing one back (Hunter's Instinct), playing one from elsewhere (Eidetic
 *  Memory), reacting to one being played (Ritual Dagger), or caring about a kind of event. Not one coming
 *  back itself (Winging It). */
export const supportsEvents = anyOf(
	hasTag('remote-play-event'),
	hasTagWhere('recursion-event', { self: '' }),
	namesCardType('event')
);

/** Works with other skills: committing them from elsewhere (Copycat, Written in the Stars) or to
 *  another investigator's test (Bestow Resolve), caring how many are committed, bringing one back (Try
 *  and Try Again), adding icons to a committed card (Moon Pendant), or caring about a kind of skill
 *  (Practice Makes Perfect). On a skill card most of these are about the skill itself (Leadership
 *  committed to another investigator's test, Persistence from the discard pile), so only fetching
 *  another card to commit counts there (Daredevil). */
export const supportsSkills = anyOf(
	hasTag('commit-found-card'),
	allOf(
		hasTag(
			'commit-other-investigator',
			'commit-from-non-hand',
			'commit-count-condition',
			'recursion-skill',
			'skill-icon-gain'
		),
		isNotSkill
	),
	namesCardType('skill')
);

/** Doesn't stop, cancel or heal what was just taken, which would be no payoff for taking it. */
const keepsHurt = lacksTag(
	'cancel-damage',
	'cancel-horror',
	'ignore-damage',
	'ignore-horror',
	'c-heal-damage',
	'c-heal-horror'
);

/** Pays you back for being hurt: a soaking asset that does something when it is defeated taking the hits
 *  (Brother Xavier's damage, Rookie Cop's clue; not one that exiles or only shuffles itself back, Leather
 *  Coat, Improvised Shield), something for each point you took (Blood Will Have Blood), or a trigger on taking
 *  damage or horror that doesn't stop or heal it, nor works against you (Detective Sherman, Lesson Learned),
 *  unlike "I've had worse…", Bandages or Enchanted Armor. Hitting the attacker back when hurt is `c-thorns`
 *  too (Guard Dog, Survival Knife): leaving those out would leave out Hunter's Armor with Hexdrinker in a
 *  search, which reads it with Armor of Thorns. */
export const isHurtPayoff = anyOf(
	allOf(
		isSoakAsset,
		hasTag('timing-defeated'),
		lacksTagWhere('exile', { self: true }),
		lacksTagWhere('play-area-to-deck', { self: true })
	),
	allOf(hasTagWhere(['timing-take-damage', 'timing-take-horror'], { penalty: '' }), keepsHurt),
	allOf(hasTag('condition-damage-horror-taken'), keepsHurt)
);

/** Pays you back for taking horror, and direct horror sets it off (Jim Culver, Sparrow Mask): horror
 *  on you from anything. Not one on horror placed on the card itself (Cloak of Resonance), nor only
 *  from an enemy attack (Armor of Thorns), nor one that stops, heals or works against you. */
export const isDirectHorrorPayoff = allOf(
	hasTagWhere('timing-take-horror', { penalty: '', self: '', source: '' }),
	keepsHurt
);

/** Pays you back for damage placed on you, from an enemy attack too (Jim Culver, Lesson Learned). Not
 *  one on damage placed on the card itself (Guard Dog, Detective Sherman), nor one that stops, heals
 *  or works against you. */
export const isDamageOnYouPayoff = allOf(
	hasTagWhere('timing-take-damage', { penalty: '', self: '' }),
	keepsHurt
);

/** Rewards how much a test succeeds by: by N or more, for each point, or by exactly N. */
export const isSucceedByPayoff = hasTag(
	'skill-value-succeed-by-or-more',
	'skill-value-succeed-by-dynamic',
	'skill-value-succeed-by-exactly'
);

/** Raises how much a test succeeds by, "when you would succeed: +2 skill value" (Daring Maneuver,
 *  Extravagant Ring, Steady-Handed). Not one that sets it to 0 (Lab Coat, Scrape By), nor one only on
 *  a failure (Granny Orne). */
export const raisesSuccessMargin = hasTagWhere('skill-value-margin-adjust', {
	on: { not: 'fail' },
	set: ''
});

/** Can add exactly 2 curse tokens to the chaos bag: it adds 2 (Deep Knowledge), or as many as you choose
 *  up to 2 or more (Ríastrad's "up to 3"), or any number you choose (Rite of Equilibrium's X). */
export const addsTwoCurses = hasTagWhere(
	'chaos-bag-add-curse',
	{ value: 2 },
	{ comparison: 'max', value: { atLeast: 2 } },
	{ comparison: 'max', value: 'dynamic' }
);

/** A talent that turns your resources into skill value. */
export const isResourceTalent = allOf(hasTrait('talent'), pumpsOwnResources);

/** The whole tarot system: a Tarot card, one that works with them, or one that uses the tarot reading
 *  deck (Observed). The trait keeps the two Tarot weaknesses, which have no tags. */
export const isTarot = anyOf(hasTrait('tarot'), hasTag('tarot'));

let _circleUndoneMultiClass: Set<string> | null = null;
/** The multi-class assets of The Circle Undone, and their upgrades, which are of one class each. */
export function isCircleUndoneMultiClass(c: Card): boolean {
	const ofCircleUndone = (x: Card) =>
		x.cardType === CardType.Asset && x.product === Product.TheCircleUndoneInvestigatorExpansion;
	_circleUndoneMultiClass ??= new Set(
		canonPlayerCards()
			.filter((x) => ofCircleUndone(x) && isMultiClass(x))
			.map((x) => x.name)
	);
	return ofCircleUndone(c) && _circleUndoneMultiClass.has(c.name);
}

/** The cards behind `codes` that the bundled database knows, in order. */
export function resolveCards(
	codes: readonly string[],
	{ dedupeByName = false, cap = Infinity }: { dedupeByName?: boolean; cap?: number } = {}
): Card[] {
	const out: Card[] = [];
	const names = new Set<string>();
	for (const code of codes) {
		if (out.length >= cap) break;
		const card = cardByCode(code);
		if (!card || (dedupeByName && names.has(card.name))) continue;
		names.add(card.name);
		out.push(card);
	}
	return out;
}

/** `items` paired with their card; codes the bundled database doesn't know are dropped. */
export function withCards<T extends { code: string }>(items: readonly T[]): (T & { card: Card })[] {
	return items.flatMap((item) => {
		const card = cardByCode(item.code);
		return card ? [{ ...item, card }] : [];
	});
}

let _specialists: Card[] | null = null;
/** Every specialist player card, by card number. */
export function specialistCards(): Card[] {
	return (_specialists ??= getAllCards()
		.filter((c) => cardUtils.deckbuildingPlayerCardsFilter(c) && isSpecialist(c))
		.sort((a, b) => (a.position ?? 0) - (b.position ?? 0)));
}

let _specialistCodes: Set<CardCode> | null = null;
export function specialistCodeSet(): Set<CardCode> {
	return (_specialistCodes ??= new Set(specialistCards().map((c) => c.code)));
}

// ─── Spotlight cards ─────────────────────────────────────────────────────────────
// A handful of cards shown as scans with per-deck insight rows. A spotlight can span several
// printings (the three core products, or every reprint), whose usage sums.

export const CORE_PRODUCTS: ReadonlySet<Product> = new Set([
	Product.CoreSet,
	Product.RevisedCoreSet,
	Product.CoreSet2026
]);

/** Two rows of five. */
const CORE_NEUTRAL_L0_NAMES = [
	'Knife',
	'Broken Bottle',
	'Flashlight',
	'Hand-Crank Flashlight',
	'Emergency Cache',
	'Guts',
	'Perception',
	'Overpower',
	'Manual Dexterity',
	'Unexpected Courage'
];
/** Unexpected Courage is not one of them. */
const CORE_NEUTRAL_CANTRIP_NAMES = ['Guts', 'Perception', 'Overpower', 'Manual Dexterity'];
const CHARISMA_RELIC_NAMES = ['Charisma', 'Relic Hunter'];

/** A logical card and every printing whose usage it sums. */
export interface SpotlightCard {
	name: string;
	codes: CardCode[];
	/** The printing whose scan is shown. */
	displayCode: CardCode;
}

const displayPrinting = (cards: Card[]): Card =>
	cards.find((c) => c.product === Product.RevisedCoreSet) ??
	cards.find((c) => c.product === Product.CoreSet2026) ??
	cards[0];

/** Every printing of these cards: their reprints in other products, and the card they reprint. */
const everyPrinting = (cards: Card[]): CardCode[] => [
	...new Set(cards.flatMap((c) => cardPrintings(c.code).map((p) => p.code)))
];

/** The core sets' cards of these names and level, each with every printing it has anywhere. */
function spotlightByNames(names: string[], xp: number): SpotlightCard[] {
	const want = new Set(names.map((n) => n.toLowerCase()));
	const byName = new Map<string, Card[]>();
	for (const c of getAllCards()) {
		if (!CORE_PRODUCTS.has(c.product)) continue;
		if (!want.has(c.name.toLowerCase())) continue;
		// Same-name leveled reprints (Emergency Cache (2)) are other cards.
		if ((c.xp ?? 0) !== xp) continue;
		const arr = byName.get(c.name) ?? [];
		arr.push(c);
		byName.set(c.name, arr);
	}
	return names.flatMap((name) => {
		const cards = byName.get(name);
		return cards?.length
			? [{ name, codes: everyPrinting(cards), displayCode: displayPrinting(cards).code }]
			: [];
	});
}

let _coreNeutralL0: SpotlightCard[] | null = null;
export function coreNeutralL0Cards(): SpotlightCard[] {
	return (_coreNeutralL0 ??= spotlightByNames(CORE_NEUTRAL_L0_NAMES, 0));
}
let _coreAllies: SpotlightCard[] | null = null;
/** Every Level 0 ally of the core sets, each with every printing it has: the earlier core set's
 *  first, then the 2026 one's, by card number. */
export function coreAllyL0Cards(): SpotlightCard[] {
	if (_coreAllies) return _coreAllies;
	const allies = getAllCards()
		.filter(
			(c) =>
				CORE_PRODUCTS.has(c.product) &&
				cardUtils.deckbuildingPlayerCardsFilter(c) &&
				c.cardType === CardType.Asset &&
				(c.xp ?? 0) === 0 &&
				(c.slots ?? []).includes(Slot.Ally)
		)
		.sort(
			(a, b) =>
				Number(a.product === Product.CoreSet2026) - Number(b.product === Product.CoreSet2026) ||
				a.code.localeCompare(b.code)
		);
	return (_coreAllies = spotlightByNames([...new Set(allies.map((c) => c.name))], 0));
}

let _coreAllyCodes: Set<CardCode> | null = null;
/** A Level 0 ally of the core sets, whichever printing. */
export function isCoreAllyL0(c: Card): boolean {
	_coreAllyCodes ??= new Set(coreAllyL0Cards().map((s) => canonCardCode(s.displayCode)));
	return _coreAllyCodes.has(canonCardCode(c.code));
}

let _charismaRelic: SpotlightCard[] | null = null;
export function charismaRelicCards(): SpotlightCard[] {
	return (_charismaRelic ??= spotlightByNames(CHARISMA_RELIC_NAMES, 3));
}

/** Cards by code, each its own spotlight, in this order. */
function spotlightsByCode(codes: CardCode[]): SpotlightCard[] {
	return resolveCards(codes).map((c) => ({
		name: c.name,
		codes: everyPrinting([c]),
		displayCode: c.code
	}));
}

/** Skill cards of one trait from one product, each its own spotlight, by card code. */
function traitSkillSpotlights(product: Product, trait: string): SpotlightCard[] {
	return getAllCards()
		.filter(
			(c) =>
				c.product === product &&
				c.cardType === CardType.Skill &&
				cardUtils.deckbuildingPlayerCardsFilter(c) &&
				traitsOf(c).includes(trait)
		)
		.sort((a, b) => a.code.localeCompare(b.code))
		.map((c) => ({ name: c.name, codes: everyPrinting([c]), displayCode: c.code }));
}

let _desperate: SpotlightCard[] | null = null;
export function desperateCards(): SpotlightCard[] {
	return (_desperate ??= traitSkillSpotlights(
		Product.ThePathToCarcosaInvestigatorExpansion,
		'desperate'
	));
}

let _innate: SpotlightCard[] | null = null;
export function innateCards(): SpotlightCard[] {
	return (_innate ??= traitSkillSpotlights(Product.TheCircleUndoneInvestigatorExpansion, 'innate'));
}

let _coreNeutralSkillUpgrades: SpotlightCard[] | null = null;
/** The starter-deck Level-2 upgrades of the core neutral cantrip skills, one per class. */
export function coreNeutralSkillUpgradeCards(): SpotlightCard[] {
	return (_coreNeutralSkillUpgrades ??= spotlightsByCode([
		'60126', // Overpower (Nathaniel Cho)
		'60228', // Perception (Harvey Walters)
		'60325', // Manual Dexterity (Winifred Habbamock)
		'60424', // Guts (Jacqueline Fine)
		'60526' // Unexpected Courage (Stella Clark)
	]));
}

let _covenants: SpotlightCard[] | null = null;
/** The Covenants of The Innsmouth Conspiracy, one per class. */
export function covenantCards(): SpotlightCard[] {
	return (_covenants ??= spotlightsByCode([
		'07110', // Sacred Covenant
		'07113', // Blasphemous Covenant
		'07116', // False Covenant
		'07120', // Paradoxical Covenant
		'07122' // Ancient Covenant
	]));
}

let _eoteSkills: SpotlightCard[] | null = null;
/** The Level 1 skills of Edge of the Earth, one per class. */
export function eoteLevelOneSkills(): SpotlightCard[] {
	return (_eoteSkills ??= spotlightsByCode([
		'08024', // Defensive Stance
		'08037', // Survey the Area
		'08052', // Savant
		'08065', // Occult Theory
		'08078' // Dauntless Spirit
	]));
}

let _tdeBasicActionSkills: SpotlightCard[] | null = null;
/** The Dream-Eaters' Survivor skills that each boost one basic action. */
export function tdeBasicActionSkills(): SpotlightCard[] {
	return (_tdeBasicActionSkills ??= spotlightsByCode([
		'06166', // Brute Force
		'06204', // Sharp Vision
		'06246' // Expeditious Retreat
	]));
}

let _dwlLevelThreePermanents: SpotlightCard[] | null = null;
/** The Dunwich Legacy's level 3 Permanent talents, one per class. */
export function dwlLevelThreePermanents(): SpotlightCard[] {
	return (_dwlLevelThreePermanents ??= spotlightsByCode([
		'02185', // Keen Eye
		'02187', // Higher Education
		'02189', // Streetwise
		'02191', // Blood Pact
		'02193' // Scrapper
	]));
}

let _ptcLevelZeroClassSkills: SpotlightCard[] | null = null;
/** The Path to Carcosa's level 0 class skills, by class, the Survivor's two last. */
export function ptcLevelZeroClassSkills(): SpotlightCard[] {
	return (_ptcLevelZeroClassSkills ??= spotlightsByCode([
		'03228', // Inspiring Presence
		'03231', // Eureka!
		'03233', // "Watch this!"
		'03235', // Torrent of Power
		'03039', // Resourceful
		'03272' // "Not without a fight!"
	]));
}

/** The skill cards a deck chooses (no signature) that meet `has`, by class, level and name. One above
 *  level 0 has its level after its name, so Deduction and Deduction (2) stay apart. */
function taggedSkillSpotlights(has: (c: Card) => boolean): SpotlightCard[] {
	return canonPlayerCards()
		.filter((c) => c.cardType === CardType.Skill && typeof c.xp === 'number' && has(c))
		.sort(
			(a, b) =>
				PLAYER_CLASSES.indexOf(cardClasses(a)[0] ?? '') -
					PLAYER_CLASSES.indexOf(cardClasses(b)[0] ?? '') ||
				(a.xp ?? 0) - (b.xp ?? 0) ||
				a.name.localeCompare(b.name)
		)
		.map((c) => ({
			name: c.xp ? `${c.name} (${c.xp})` : c.name,
			codes: everyPrinting([c]),
			displayCode: c.code
		}));
}

/** Discovers a clue: an additional one when investigating (Deduction), or one of its own (Contemplative). */
const discoversClue = hasTag(
	'clue-discover-additional-this-location',
	'clue-discover-additional-connecting-location',
	'clue-discover-additional-any-location',
	'clue-discover-your-location',
	'clue-discover-connecting-location',
	'clue-discover-any-location'
);

/** Deals damage: added to an attack (Vicious Blow), or dealt by itself (Long Shot). */
const dealsDamage = hasTag(
	'damage-plus',
	'damage-to-enemy-your-location',
	'damage-to-enemy-connecting-location'
);

let _clueSkills: SpotlightCard[] | null = null;
/** The skill cards that discover clues. */
export function clueSkills(): SpotlightCard[] {
	return (_clueSkills ??= taggedSkillSpotlights(discoversClue));
}

let _damageSkills: SpotlightCard[] | null = null;
/** The skill cards that deal damage. */
export function damageSkills(): SpotlightCard[] {
	return (_damageSkills ??= taggedSkillSpotlights(dealsDamage));
}

let _synergy: SpotlightCard[] | null = null;
/** The Synergy cards of Edge of the Earth, one per class and a neutral one. */
export function synergyCards(): SpotlightCard[] {
	return (_synergy ??= spotlightsByCode([
		'08022', // Gang Up
		'08036', // Join the Caravan
		'08050', // Cheat the System
		'08062', // Close the Circle
		'08077', // Strength in Numbers
		'08129' // Call for Backup
	]));
}

let _multiClassTalents: SpotlightCard[] | null = null;
/** The talents of Edge of the Earth that three classes share. */
export function multiClassTalents(): SpotlightCard[] {
	return (_multiClassTalents ??= spotlightsByCode([
		'08120', // Prophetic
		'08121', // Sleuth
		'08122', // Bruiser
		'08123', // Crafty
		'08124' // Antiquary
	]));
}

let _masks: SpotlightCard[] | null = null;
/** The Masks of The Feast of Hemlock Vale, one per class and a neutral one. */
export function maskCards(): SpotlightCard[] {
	return (_masks ??= spotlightsByCode([
		'10023', // Wolf Mask
		'10043', // Mouse Mask
		'10067', // Fox Mask
		'10084', // Cat Mask
		'10111', // Sparrow Mask
		'10133' // Broken Diadem
	]));
}

let _footwear: SpotlightCard[] | null = null;
/** Every Footwear asset, by card number. */
export function footwearCards(): SpotlightCard[] {
	return (_footwear ??= spotlightsByCode(
		canonPlayerCards()
			.filter(typeWithTrait(CardType.Asset, 'footwear'))
			.map((c) => c.code)
			.sort()
	));
}

/** One spotlight per (name, level), merging every reprint across all products; a level above 0 is
 *  appended to the name so "Vicious Blow (2)" stays distinct. */
function reprintSpotlights(specs: { name: string; xp: number }[]): SpotlightCard[] {
	return specs.flatMap(({ name, xp }) => {
		const cards = getAllCards()
			.filter(
				(c) => c.name === name && (c.xp ?? 0) === xp && cardUtils.deckbuildingPlayerCardsFilter(c)
			)
			.sort((a, b) => a.code.localeCompare(b.code));
		return cards.length
			? [
					{
						name: xp > 0 ? `${name} (${xp})` : name,
						codes: cards.map((c) => c.code),
						displayCode: displayPrinting(cards).code
					}
				]
			: [];
	});
}

/** Level 0 cards whose "could take it but didn't" rate the precompute tallies over every deck. An
 *  entry of several cards is one check: a deck that could take any of them is eligible, and running
 *  any of them uses it (Lucky! and Timely Intervention, so a player of one chapter's core set still
 *  shows the staple). An entry with `minWillpower` only counts the decks of investigators with at
 *  least that willpower; one with `notUsingMin` counts every deck, but only calls out skipping it in
 *  the decks of investigators that strong. */
const ELIGIBILITY_CARDS = [
	{ id: 'viciousBlow', names: ['Vicious Blow'], notUsingMin: { skill: 'combat', min: 4 } },
	{ id: 'deduction', names: ['Deduction'], notUsingMin: { skill: 'intellect', min: 4 } },
	{ id: 'magnifyingGlass', names: ['Magnifying Glass'] },
	{ id: 'milanDorothy', names: ['Dr. Milan Christopher', 'Dorothy Simmons'] },
	{ id: 'shrivelling', names: ['Shrivelling'], minWillpower: 4 },
	{ id: 'cosmicFlame', names: ['Cosmic Flame'], minWillpower: 4 },
	{ id: 'wardOfProtection', names: ['Ward of Protection'] },
	{ id: 'arcaneInitiate', names: ['Arcane Initiate'] },
	{ id: 'luckyCigaretteCase', names: ['Lucky Cigarette Case'] },
	{ id: 'pickpocketingStickyFingers', names: ['Pickpocketing', 'Sticky Fingers'] },
	{ id: 'luckyTimelyIntervention', names: ['Lucky!', 'Timely Intervention'] },
	{ id: 'lookWhatIFound', names: ['"Look what I found!"'] },
	// The core sets' stat talents, one per class: the Revised Core Set's, then the 2026 one's.
	{ id: 'physicalTraining', names: ['Physical Training'] },
	{ id: 'hyperawareness', names: ['Hyperawareness'] },
	{ id: 'hardKnocks', names: ['Hard Knocks'] },
	{ id: 'arcaneStudies', names: ['Arcane Studies'] },
	{ id: 'digDeep', names: ['Dig Deep'] },
	{ id: 'endurance', names: ['Endurance'] },
	{ id: 'sharpRhetoric', names: ['Sharp Rhetoric'] },
	{ id: 'silverTongue', names: ['Silver Tongue'] },
	{ id: 'spiritualIntuition', names: ['Spiritual Intuition'] },
	{ id: 'levelheaded', names: ['Levelheaded'] }
] as const;
export type EligibilityCardId = (typeof ELIGIBILITY_CARDS)[number]['id'];

/** A check whose "could include it but didn't" rate the precompute tallies over every deck: a deck
 *  is eligible when its investigator and meta can take any of `eligibilityCodes` (kohaku
 *  `card.canUse`), and used it when any version ran one of `usedCodes`. */
export interface EligibilityTarget {
	id: EligibilityCardId;
	/** Its cards' names, joined for a row label. */
	name: string;
	/** Each card at Level 0, every reprint. */
	spotlights: SpotlightCard[];
	eligibilityCodes: CardCode[];
	usedCodes: CardCode[];
	/** Printings that, left in the final version, mean the card was kept: its own, and every
	 *  higher level of it, since upgrading is not removing. */
	keptCodes: CardCode[];
	/** Only the decks of investigators with at least this willpower count. */
	minWillpower?: number;
	/** Only the decks of investigators this strong count as not using it. */
	notUsingMin?: SkillMin;
}

/** A skill an investigator must print at least `min` of. */
export interface SkillMin {
	skill: 'willpower' | 'intellect' | 'combat' | 'agility';
	min: number;
}

/** Whether an investigator card meets a minimum; anyone meets none. */
export function meetsSkillMin(card: Card | undefined, need: SkillMin | undefined): boolean {
	if (!need) return true;
	const skills = {
		willpower: card?.skillWillpower,
		intellect: card?.skillIntellect,
		combat: card?.skillCombat,
		agility: card?.skillAgility
	};
	return (skills[need.skill] ?? 0) >= need.min;
}

let _eligibility: EligibilityTarget[] | null = null;
/** Every tracked check, its cards at Level 0. */
export function eligibilityTargets(): EligibilityTarget[] {
	return (_eligibility ??= ELIGIBILITY_CARDS.flatMap((tracked) => {
		const names: readonly string[] = tracked.names;
		// Every reprint at Level 0, so a card the 2026 Core Set reprints counts its earlier printings.
		const spotlights = reprintSpotlights(names.map((name) => ({ name, xp: 0 })));
		if (!spotlights.length) return [];
		const everyLevel = getAllCards()
			.filter((c) => names.includes(c.name) && cardUtils.deckbuildingPlayerCardsFilter(c))
			.map((c) => c.code);
		const levelZero = spotlights.flatMap((s) => s.codes);
		return [
			{
				id: tracked.id,
				name: names.join(' / '),
				spotlights,
				eligibilityCodes: spotlights.map((s) => s.displayCode),
				usedCodes: levelZero,
				keptCodes: [...new Set([...levelZero, ...everyLevel])],
				...('minWillpower' in tracked ? { minWillpower: tracked.minWillpower } : {}),
				...('notUsingMin' in tracked ? { notUsingMin: tracked.notUsingMin } : {})
			}
		];
	}));
}

/** The tracked cards with these ids, in that order. */
export function eligibilityTargetsOf(ids: EligibilityCardId[]): EligibilityTarget[] {
	return ids.flatMap((id) => eligibilityTargets().filter((t) => t.id === id));
}

let _coreCantrips: SpotlightCard[] | null = null;
export function coreCantripCards(): SpotlightCard[] {
	return (_coreCantrips ??= spotlightByNames(CORE_NEUTRAL_CANTRIP_NAMES, 0));
}

let _insightCodes: Set<CardCode> | null = null;
/** Every printing a spotlight widget reads from the per-deck footprints. */
export function insightTrackedCodeSet(): Set<CardCode> {
	if (!_insightCodes) {
		_insightCodes = new Set<CardCode>();
		for (const sc of [
			...coreNeutralL0Cards(),
			...charismaRelicCards(),
			...desperateCards(),
			...innateCards(),
			...coreNeutralSkillUpgradeCards(),
			...coreCantripCards(),
			...eoteLevelOneSkills(),
			...tdeBasicActionSkills(),
			...dwlLevelThreePermanents(),
			...ptcLevelZeroClassSkills(),
			...clueSkills(),
			...damageSkills()
		])
			for (const code of sc.codes) _insightCodes.add(code);
	}
	return _insightCodes;
}

/** A spotlight's display card with how many decks ran it, any printing: once each. */
export function spotlightTiles(
	spotlights: SpotlightCard[],
	cardStats: Record<CardCode, CardStat>
): { card: Card; count: number }[] {
	return spotlights.flatMap((s) => {
		const card = cardByCode(s.displayCode);
		return card ? [{ card, count: cardStats[canonCardCode(s.displayCode)]?.decks ?? 0 }] : [];
	});
}

/** The spotlights with a printing that is owned, or that a deck ran. */
export function trackedSpotlights(
	spotlights: SpotlightCard[],
	cardStats: Record<CardCode, CardStat>,
	trackedProducts: Product[] | null
): SpotlightCard[] {
	return spotlights.filter(
		(s) =>
			s.codes.some((code) => isCardTracked(cardByCode(code)?.product, trackedProducts)) ||
			(cardStats[canonCardCode(s.displayCode)]?.decks ?? 0) > 0
	);
}

/** Copies of a spotlight card a deck ran: the most of any one printing. */
export const spotlightCopies = (deck: InsightDeck, s: SpotlightCard | undefined): number =>
	Math.max(0, ...(s?.codes ?? []).map((c) => deck.slots[c] ?? 0));

/** An insight-table row: how many decks meet a condition, with up to three of their investigators. */
export interface InsightRow {
	label: string;
	count: number;
	investigators: CardCode[];
	/** The denominator of the row's percentage, shown on hover. */
	total: number;
	/** Print the denominator inline instead. */
	showTotal?: boolean;
	/** The decks of `count`. */
	decks: () => CountedDecks;
}

export interface InsightRowDef {
	label: () => string;
	pred: (deck: InsightDeck) => boolean;
	/** Count the decks that do not meet `pred`. A deck without a footprint meets none, so the count
	 *  is the rest of `total`. */
	not?: boolean;
}

/** Insight rows over the decks' footprints, each a share of `total` decks. */
export function insightRows(
	defs: InsightRowDef[],
	decks: InsightDeck[],
	total: number,
	source: CountSource
): InsightRow[] {
	return defs.map((d) => {
		const met = qualifyingInvestigators(decks, d.pred);
		const meeting = () =>
			new Set(decks.flatMap((deck) => (deck.id && d.pred(deck) ? [deck.id] : [])));
		if (!d.not)
			return {
				label: d.label(),
				total,
				...met,
				decks: () => {
					const ids = meeting();
					return countedDecks(source, met.count, (deck) => ids.has(deck.id));
				}
			};
		const { investigators } = qualifyingInvestigators(decks, (deck) => !d.pred(deck));
		const count = Math.max(0, total - met.count);
		return {
			label: d.label(),
			total,
			count,
			investigators,
			decks: () => {
				const ids = meeting();
				return countedDecks(source, count, (deck) => deck.totals.withList > 0 && !ids.has(deck.id));
			}
		};
	});
}

let _allyCodes: Set<CardCode> | null = null;
let _accessoryCodes: Set<CardCode> | null = null;
const slotCodeSet = (slot: Slot): Set<CardCode> =>
	new Set(
		getAllCards()
			.filter((c) => c.slots?.includes(slot))
			.map((c) => c.code)
	);
/** Every card that takes an Ally slot (Charisma adds one). */
export const allySlotCodeSet = (): Set<CardCode> => (_allyCodes ??= slotCodeSet(Slot.Ally));
/** Every card that takes an Accessory slot (Relic Hunter adds one). */
export const accessorySlotCodeSet = (): Set<CardCode> =>
	(_accessoryCodes ??= slotCodeSet(Slot.Accessory));

let _custOptXp: Record<CardCode, number[]> | null = null;
/** Customizable card → the boxes each option needs ticked, by option index. */
export function customizableOptionXp(): Record<CardCode, number[]> {
	if (!_custOptXp) {
		_custOptXp = {};
		for (const c of getAllCards())
			if (c.customizationOptions) _custOptXp[c.code] = c.customizationOptions.map((o) => o.xp);
	}
	return _custOptXp;
}

interface CustomizableOptionRow {
	/** The option's index on the card. */
	index: number;
	title: string;
	description: string;
	/** Boxes to tick before the option applies. */
	boxes: number;
	count: number;
	/** The most recent investigator who used it. */
	recent: Card | null;
}

interface CustomizableRow {
	card: Card;
	/** Decks that ran the card. */
	total: number;
	options: CustomizableOptionRow[];
	/** Level → decks that reached it. */
	levels: Record<string, number>;
	maxLevel: number;
}

/** Every customizable card, by set then number, with how its decks
 *  customized it. The untitled options are the xp-0 "choose …" starters and are left out. */
export function customizableRows(usage: CustomizableUsage): CustomizableRow[] {
	return getAllCards()
		.filter(isCustomizable)
		.sort((a, b) => a.code.localeCompare(b.code))
		.map((card) => {
			const u = usage[card.code];
			const opts = card.customizationOptions ?? [];
			const options = opts.flatMap((opt, i): CustomizableOptionRow[] => {
				if (!opt.text?.title) return [];
				const o = u?.options[String(i)];
				return [
					{
						index: i,
						title: opt.text.title,
						description: opt.text.description ?? '',
						boxes: opt.xp ?? 0,
						count: o?.count ?? 0,
						recent: o?.recent[0] ? (cardByCode(o.recent[0]) ?? null) : null
					}
				];
			});
			const totalBoxes = opts.reduce((n, o) => n + (o.xp ?? 0), 0);
			return {
				card,
				total: Object.values(u?.levels ?? {}).reduce((n, x) => n + x, 0),
				options,
				levels: u?.levels ?? {},
				// Ticking stops at 10 boxes, so the level tops out at 5.
				maxLevel: Math.ceil(Math.min(totalBoxes, 10) / 2)
			};
		});
}

interface SpecialistMatrix {
	/** Lit when any of the investigator's decks ran a specialist card. */
	roster: { card: Card; lit: boolean }[];
	investigators: UsageShare;
	cards: UsageShare;
	/** Per allowed trait, the specialist cards allowing it, each with the decks that ran it of
	 *  investigators WITH that trait: Roland (Agency, Detective) doesn't count on the Police row. */
	traits: { trait: string; cards: { card: Card; decks: number }[] }[];
}

/** Whether an investigator has a trait, given lowercased. */
export function investigatorHasTrait(code: CardCode, trait: string): boolean {
	const card = cardByCode(code);
	return card ? traitsOf(card).includes(trait) : false;
}

/** The specialist cards that are owned, or that a deck ran. */
const shownSpecialists = (
	specialistUsage: ProfilePayload['specialistUsage'],
	trackedProducts: Product[] | null
): Card[] =>
	specialistCards().filter(
		(c) => specialistUsage[c.code] || isCardTracked(c.product, trackedProducts)
	);

/** The specialist cards an investigator can include, or included as their parallel, each with how
 *  many of their decks ran it. */
export function specialistsFor(
	investigator: Card,
	specialistUsage: ProfilePayload['specialistUsage'],
	trackedProducts: Product[] | null
): { card: Card; decks: number }[] {
	return shownSpecialists(specialistUsage, trackedProducts)
		.map((card) => ({ card, decks: specialistUsage[card.code]?.[investigator.code] ?? 0 }))
		.filter(({ card, decks }) => decks > 0 || cardUtils.canUse(investigator, {}, card));
}

/** Which specialist cards were fielded, by investigator of the roster and by allowed trait. A card
 *  shows when it is owned or a deck ran it. */
export function specialistMatrix(
	specialistUsage: ProfilePayload['specialistUsage'],
	roster: readonly Card[],
	trackedProducts: Product[] | null
): SpecialistMatrix {
	const users = new Set(Object.values(specialistUsage).flatMap((decks) => Object.keys(decks)));
	const investigators = roster.map((card) => ({ card, lit: users.has(card.code) }));
	const shown = shownSpecialists(specialistUsage, trackedProducts);
	const decksOf = (card: Card, trait: string) =>
		Object.entries(specialistUsage[card.code] ?? {}).reduce(
			(sum, [inv, decks]) => (investigatorHasTrait(inv, trait) ? sum + decks : sum),
			0
		);
	const traits = [...new Set(shown.flatMap(specialistTraitsOf))].sort().map((trait) => ({
		trait,
		cards: shown
			.filter((c) => specialistTraitsOf(c).includes(trait))
			.map((card) => ({ card, decks: decksOf(card, trait) }))
	}));
	return {
		roster: investigators,
		investigators: {
			played: investigators.filter((i) => i.lit).length,
			total: investigators.length
		},
		cards: {
			played: shown.filter((c) => specialistUsage[c.code]).length,
			total: shown.length
		},
		traits
	};
}

/** Multi-class cards of the same two classes, or every card of three. */
interface MultiClassGroup {
	/** Empty for the cards of three. */
	classes: string[];
	cards: { card: Card; classes: string[] }[];
}

/** Cards by the two classes they have, in class order, then those of three; each by card number. */
export function multiClassGroups(cards: readonly Card[]): MultiClassGroup[] {
	const rank = (cls: string) => PLAYER_CLASSES.indexOf(cls);
	const groups = new Map<string, MultiClassGroup>();
	for (const card of cards) {
		const classes = cardClasses(card).sort((a, b) => rank(a) - rank(b));
		const pair = classes.length === 2 ? classes : [];
		const group = groups.get(pair.join('/')) ?? { classes: pair, cards: [] };
		group.cards.push({ card, classes });
		groups.set(pair.join('/'), group);
	}
	const order = ({ classes: [a, b] }: MultiClassGroup) =>
		a ? rank(a) * PLAYER_CLASSES.length + rank(b) : Infinity;
	return [...groups.values()]
		.map((g) => ({
			...g,
			cards: g.cards.sort((a, b) => a.card.code.localeCompare(b.card.code))
		}))
		.sort((a, b) => (order(a) === order(b) ? 0 : order(a) - order(b)));
}

/** The decks meeting `predicate`, with up to `cap` distinct (canonical) investigators among them. */
function qualifyingInvestigators(
	decks: InsightDeck[],
	predicate: (deck: InsightDeck) => boolean,
	cap = 3
): { count: number; investigators: CardCode[] } {
	let count = 0;
	const seen = new Set<string>();
	const investigators: CardCode[] = [];
	for (const d of decks) {
		if (!predicate(d)) continue;
		count++;
		const inv = canonInvestigator(d.investigator);
		if (!seen.has(inv) && investigators.length < cap) {
			seen.add(inv);
			investigators.push(inv);
		}
	}
	return { count, investigators };
}
