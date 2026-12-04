import {
	BasicAction,
	CardType,
	type Card,
	type CardClass,
	type CardCode
} from '@5argon/arkham-kohaku';
import { canonCardCode, cardClasses, investigatorClass } from '$lib/campaign/decks/card-identity';
import { choosableCards, choosesLater } from '$lib/campaign/decks/chosen-cards';
import { countStats, utilizationItems } from '$lib/campaign/decks/card-views';
import {
	secondaryClassCards,
	secondaryClasses,
	splashableCards,
	usableCards,
	usableForms,
	type CardBack
} from '$lib/campaign/decks/deck-access';
import { careerOf, countedDecks, type CountedDecks } from '$lib/campaign/decks/deck-views';
import {
	costsBetween,
	eventWithAction,
	hasAction,
	hasHealth,
	hasSanity,
	hasTrait,
	hasWildIcon,
	isPermanent,
	levelBetween,
	typeWithTrait,
	healsDamage,
	healsHorror
} from '$lib/campaign/utils/card-filters';
import { hasTag } from '$lib/campaign/utils/card-tags';
import {
	PARALLEL_BACK_SPLASHES,
	PARALLEL_BACK_TRAITS,
	REGULAR_BACK_TRAITS,
	type TraitAccess
} from '$lib/campaign/profile/widgets/investigators';
import type { CardCount, DeckHistoryEntry } from '$lib/profile/profile-types';
import * as m from '$lib/paraglide/messages.js';
import CardRankListView from '../cards/CardRankListView.svelte';
import CardSetView from '../cards/CardSetView.svelte';
import CardUtilizationView from '../cards/CardUtilizationView.svelte';
import PlayerCardUsageView from '../cards/PlayerCardUsageView.svelte';
import ChosenCardsView from '../investigators/detail/ChosenCardsView.svelte';
import {
	decksOnBack,
	decksOnFront,
	deckSource,
	ownedParallel,
	ranOnBack,
	ranOnFront
} from './deck-source';
import {
	cardsOfBack,
	cardStatsOf,
	decksRunning,
	mostUsedLevelZero,
	mostUsedUpgraded,
	specialistUsage,
	utilization
} from './shared-renderers';
import { widget, type RenderContext, type WidgetRenderer } from './widget-renderer';

/** The page's investigator. */
const inv = (c: RenderContext): CardCode => c.investigator ?? '';

/** The cards the regular back can splash, with the decks of either back that splashed each. */
function splashesOf(c: RenderContext): CardCount[] {
	const splashable = splashableCards(inv(c));
	return (careerOf(c.payload, c.investigator)?.splashes ?? []).filter((x) =>
		splashable.has(x.code)
	);
}

/** The decks behind a splash card's count, for the count to open. */
const decksSplashing =
	(c: RenderContext) =>
	(printing: CardCode): CountedDecks => {
		const code = canonCardCode(printing);
		const total = splashesOf(c).find((x) => x.code === code)?.decks;
		return countedDecks(deckSource(c), total ?? 0, (d) => !!d.splashes?.includes(code));
	};

/** The cards an investigator chooses among as scans, each with the decks that chose it. */
const chosenCardScans: WidgetRenderer = widget(ChosenCardsView, (c) => {
	const chosen = careerOf(c.payload, c.investigator)?.chosenCards ?? [];
	const later = choosesLater(inv(c));
	return {
		cards: choosableCards(inv(c)).map((code) => ({
			decks: 0,
			later: 0,
			...chosen.find((x) => x.code === code),
			code
		})),
		split: later,
		decksRunning: (code: CardCode, when?: 'start' | 'later'): CountedDecks => {
			const counted = chosen.find((x) => x.code === code);
			const total = counted?.decks ?? 0;
			const addedLater = counted?.later ?? 0;
			const isLater = (d: DeckHistoryEntry) => !!d.chosenLater?.includes(code);
			return {
				...countedDecks(
					deckSource(c),
					when === 'later' ? addedLater : when === 'start' ? total - addedLater : total,
					(d) => !!d.chosenCards?.includes(code) && (!when || isLater(d) === (when === 'later'))
				),
				...(later
					? {
							figure: (d) =>
								isLater(d) ? m.investigators_chosen_later() : m.investigators_chosen_start()
						}
					: {})
			};
		}
	};
});

/** A widget about the parallel, left out where it isn't owned. */
const ofParallel = (renderer: WidgetRenderer): WidgetRenderer => ({
	...renderer,
	skip: (c) => !ownedParallel(c)
});

const ofBack = (back: CardBack, renderer: WidgetRenderer): WidgetRenderer =>
	back === 'parallel' ? ofParallel(renderer) : renderer;

/** The cards of a back as tiles, filled by the decks with it; `cls` when they are of one class. */
const backTiles = (
	back: CardBack,
	cards: (investigator: CardCode) => ReadonlySet<CardCode>,
	cls: CardClass | null = null
): WidgetRenderer =>
	ofBack(
		back,
		widget(PlayerCardUsageView, (c) => ({
			...cardsOfBack(c, back, cards(inv(c))),
			ownedProducts: c.payload.settings.ownedProducts,
			cls
		}))
	);

/** The cards a back lets in as a form meeting `pred`, by canonical code. */
const usableOf =
	(back: CardBack, pred: (form: Card, investigator: CardCode) => boolean) =>
	(investigator: CardCode): ReadonlySet<CardCode> =>
		new Set(
			[...usableForms(investigator, back)].flatMap(([code, forms]) =>
				forms.some((form) => pred(form, investigator)) ? [code] : []
			)
		);

/** The owned cards meeting `predicate` that a back lets in, lit by the decks with it, or by every deck
 *  for an investigator of `eitherBack`. */
const backGrid = (
	back: CardBack,
	predicate: (card: Card, investigator: CardCode) => boolean,
	eitherBack: readonly CardCode[] = []
): WidgetRenderer =>
	ofBack(
		back,
		widget(CardSetView, (c) => {
			const usable = usableOf(back, predicate)(inv(c));
			const either = eitherBack.includes(inv(c));
			return {
				...utilizationItems(
					(card) => usable.has(card.code),
					either ? cardStatsOf(c) : countStats(ranOnBack(c, back)),
					c.payload.settings.ownedProducts,
					null
				),
				decksRunning: either ? decksRunning(c) : decksOnBack(c, back)
			};
		})
	);

/** A card of a class or more; anyone can take a neutral one. */
const isOfClass = (card: Card): boolean => !cardClasses(card).includes('neutral');

/** A card with "seal", as a deckbuilding option asks: one that only works with sealed tokens too. */
const saysSeal = (card: Card): boolean => !!card.tags?.includes('se');

/** The owned cards of a trait that a back lets in. Where the trait is access only, not the neutral ones
 *  or those of the investigator's class, and where it is parallel only, not those the regular back
 *  takes. */
const traitGrid = (
	back: CardBack,
	{ trait, accessOnly, parallelOnly, eitherBack }: TraitAccess
): WidgetRenderer => {
	const ofTrait = trait === 'seal' ? saysSeal : hasTrait(trait);
	const ofOtherClass = (card: Card, investigator: CardCode) =>
		isOfClass(card) && !cardClasses(card).includes(investigatorClass(investigator));
	return backGrid(
		back,
		(card, investigator) =>
			ofTrait(card) &&
			(!accessOnly?.includes(investigator) || ofOtherClass(card, investigator)) &&
			!(parallelOnly?.includes(investigator) && usableCards(investigator).has(card.code)),
		eitherBack
	);
};

/** The events of a trait an investigator's parallel front does something with: those either back takes,
 *  lit by the decks with that front. */
const parallelFrontEvents = (
	trait: string,
	pred: (card: Card) => boolean = () => true
): WidgetRenderer => {
	const ofTrait = typeWithTrait(CardType.Event, trait);
	return ofParallel(
		widget(CardSetView, (c) => {
			const backs = (['regular', 'parallel'] as const).map((back) =>
				usableOf(back, (form) => ofTrait(form) && pred(form))(inv(c))
			);
			return {
				...utilizationItems(
					(card) => backs.some((usable) => usable.has(card.code)),
					countStats(ranOnFront(c, 'parallel')),
					c.payload.settings.ownedProducts,
					null
				),
				decksRunning: decksOnFront(c, 'parallel')
			};
		})
	);
};

const isFast = hasTag('keyword-fast');
const isNotFast = (card: Card): boolean => !isFast(card);

const inExtraDeck = (c: RenderContext): CardCount[] =>
	careerOf(c.payload, c.investigator)?.extraDeck ?? [];

/** The Ally assets parallel Jim Culver's spirit deck can hold, level 0–2 of any class, lit by the decks
 *  that had each in theirs. */
const jimSpiritDeck = ofParallel(
	widget(CardSetView, (c) => {
		const isAllyAsset = typeWithTrait(CardType.Asset, 'ally');
		return {
			...utilizationItems(
				(card) => isAllyAsset(card) && isOfClass(card) && (card.xp ?? 0) <= 2,
				countStats(inExtraDeck(c)),
				c.payload.settings.ownedProducts,
				null
			),
			decksRunning: (printing: CardCode) => {
				const code = canonCardCode(printing);
				const total = inExtraDeck(c).find((x) => x.code === code)?.decks;
				return countedDecks(deckSource(c), total ?? 0, (d) => !!d.extraDeck?.includes(code));
			}
		};
	})
);

/** The Tome assets Daisy Walker's regular back takes, lit by every deck of hers. */
const daisyTomes: WidgetRenderer = widget(CardUtilizationView, (c) => {
	const usable = usableOf('regular', typeWithTrait(CardType.Asset, 'tome'))(inv(c));
	return utilization(c, (card) => usable.has(card.code));
});

const isAsset = (card: Card): boolean => card.cardType === CardType.Asset;
const isEvent = (card: Card): boolean => card.cardType === CardType.Event;
const isSkill = (card: Card): boolean => card.cardType === CardType.Skill;
/** An asset to soak damage or horror. */
const isSoakAsset = (card: Card): boolean =>
	isAsset(card) && (hasHealth(1)(card) || hasSanity(1)(card));

/** Cards of a class or more, of these levels. */
const classLevels = (min: number, max: number) => {
	const ofLevels = levelBetween(min, max);
	return (card: Card): boolean => isOfClass(card) && ofLevels(card);
};

/** The events either back takes as tiles, filled by every deck: Wendy Adams's amulet and the others'
 *  own abilities have nothing to do with the back. */
const eventUsage = widget(PlayerCardUsageView, (c) => {
	const backs: CardBack[] = ownedParallel(c) ? ['regular', 'parallel'] : ['regular'];
	return {
		cardStats: cardStatsOf(c),
		ownedProducts: c.payload.settings.ownedProducts,
		cls: null,
		usable: new Set(backs.flatMap((back) => [...usableOf(back, isEvent)(inv(c))])),
		decksRunning: decksRunning(c)
	};
});

/** The renderers of the investigators' own widgets, by widget id. */
export const INVESTIGATOR_RENDERERS: Record<string, WidgetRenderer> = {
	...Object.fromEntries(
		REGULAR_BACK_TRAITS.map((access) => [access.id, traitGrid('regular', access)])
	),
	markHealth: backGrid('regular', hasHealth(2)),
	minhWildIcons: backGrid('regular', hasWildIcon),
	eventUsage,
	akachiCharges: backGrid('regular', hasTag('uses-starting-charge')),
	assetUsage: backTiles('regular', usableOf('regular', isAsset)),
	yorickSoakAssets: backGrid('regular', (card) => isSoakAsset(card) && !hasTrait('ally')(card)),
	allyUsage: backGrid('regular', typeWithTrait(CardType.Asset, 'ally')),
	tommySoakAssets: backGrid('regular', isSoakAsset),
	ritaEvade: backGrid('regular', hasAction(BasicAction.Evade)),
	ursulaInvestigate: backGrid('regular', hasAction(BasicAction.Investigate)),
	healsHorror: backGrid('regular', healsHorror),
	healsDamage: backGrid('regular', healsDamage),
	parleyUsage: backGrid('regular', hasTag('c-parley')),
	joeInsightEvents: backGrid('regular', typeWithTrait(CardType.Event, 'insight')),
	kateScienceAssets: backGrid('regular', typeWithTrait(CardType.Asset, 'science')),
	toolAssetUsage: backGrid('regular', typeWithTrait(CardType.Asset, 'tool')),
	bobItems: backGrid('regular', typeWithTrait(CardType.Asset, 'item')),
	aminaAssets: backGrid('regular', (card) => isAsset(card) && costsBetween(3, Infinity)(card)),
	darrellEvidence: backGrid('regular', hasTag('c-evidence')),
	darrellShroudReduction: backGrid('regular', hasTag('location-shroud-reduction')),
	darrellDifficultyReduction: backGrid(
		'regular',
		hasTag('test-difficulty-reduce', 'enemy-value-fight-reduction', 'enemy-value-evade-reduction')
	),
	// A chaos token is a game effect too. The card goes beneath her, which a permanent can't.
	dianaCancel: backGrid(
		'regular',
		(card) => hasTag('c-cancel-effect', 'cancel-chaos')(card) && !isPermanent(card)
	),
	dianaIgnore: backGrid(
		'regular',
		(card) => hasTag('c-ignore-effect', 'c-ignore-token')(card) && !isPermanent(card)
	),
	gloriaEncounterDeckLook: backGrid('regular', hasTag('deck-look-encounter')),
	nathanielFightEvents: backGrid('regular', eventWithAction(BasicAction.Fight)),
	nathanielDamageEvents: backGrid(
		'regular',
		(card) => isEvent(card) && hasTag('c-automatic-damage')(card)
	),
	harveyDraws: backGrid('regular', hasTag('c-draw')),
	jacquelineTokenReveal: backGrid('regular', hasTag('c-token-reveal')),
	luciusPrecision: backGrid('regular', hasTag('c-precision')),
	winifredSucceedBy: backGrid('regular', hasTag('c-succeed-by')),
	stellaFailBenefit: backGrid('regular', hasTag('c-fail-forward')),
	prestonServices: backGrid('regular', hasTrait('service')),
	mandyDeckSearch: backGrid('regular', hasTag('c-deck-search')),
	mandyEncounterDeckSearch: backGrid('regular', hasTag('deck-search-encounter')),
	doomPlay: backGrid('regular', hasTag('c-doom-play')),
	marieSpellActions: backGrid(
		'regular',
		(card) => hasTrait('spell')(card) && hasTag('ability-action')(card)
	),
	maryBless: backGrid('regular', hasTag('c-bless')),
	skillUsage: backTiles('regular', usableOf('regular', isSkill)),
	agathaEvents: backGrid('regular', typeWithTrait(CardType.Event, 'spell', 'insight')),
	agathaSeal: backGrid('regular', hasTag('c-seal')),
	agathaCancel: backGrid('regular', hasTag('cancel-chaos')),
	agathaIgnore: backGrid('regular', hasTag('c-ignore-token')),
	charlieLevel1To2: backTiles(
		'regular',
		usableOf('regular', (card) => classLevels(1, 2)(card) && !hasTrait('ally')(card))
	),
	lolaLevel3: backTiles('regular', usableOf('regular', classLevels(3, 3))),
	lolaParallelLevel3To4: backTiles('parallel', usableOf('parallel', classLevels(3, 4))),
	lilyDisciplines: chosenCardScans,
	rolandDirectives: ofParallel(chosenCardScans),
	parallelSpecialists: specialistUsage('parallel'),
	jimSpiritDeck,
	agnesSpellEvents: parallelFrontEvents('spell'),
	// His Red Tape makes one fast.
	rolandInsightEvents: parallelFrontEvents('insight', isNotFast),
	rolandTacticEvents: parallelFrontEvents('tactic', isNotFast),
	daisyTomes,
	secondaryClassUsage: widget(
		PlayerCardUsageView,
		(c) => {
			const classes = secondaryClasses(inv(c));
			return {
				...cardsOfBack(c, 'regular', secondaryClassCards(inv(c))),
				ownedProducts: c.payload.settings.ownedProducts,
				cls: classes.length === 1 ? classes[0] : null
			};
		},
		(c) => {
			const classes = secondaryClasses(inv(c));
			return classes.length > 2
				? c.def.label()
				: m.framework_title_class_usage({
						classes: classes.map((cls) => m.shared_class({ class: cls })).join(' / ')
					});
		}
	),
	splashUsage: widget(PlayerCardUsageView, (c) => ({
		cardStats: countStats(splashesOf(c)),
		ownedProducts: c.payload.settings.ownedProducts,
		cls: null,
		usable: splashableCards(inv(c)),
		decksRunning: decksSplashing(c)
	})),
	splashRanking: widget(CardRankListView, (c) => ({
		cards: splashesOf(c),
		title: c.def.label(),
		decksRunning: decksSplashing(c)
	})),
	parallelLevelZeroCards: ofParallel(mostUsedLevelZero('parallel')),
	parallelUpgradedCards: ofParallel(mostUsedUpgraded('parallel')),
	parallelPlayerCardUsage: backTiles('parallel', (i) => usableCards(i, 'parallel')),
	...Object.fromEntries(
		PARALLEL_BACK_SPLASHES.map(({ id, classes }) => [
			id,
			backTiles(
				'parallel',
				(i) => splashableCards(i, 'parallel'),
				classes.length === 1 ? classes[0] : null
			)
		])
	),
	...Object.fromEntries(
		PARALLEL_BACK_TRAITS.map((access) => [access.id, traitGrid('parallel', access)])
	)
};
