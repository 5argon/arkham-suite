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
	type CardBack
} from '$lib/campaign/decks/deck-access';
import { careerOf, countedDecks, type CountedDecks } from '$lib/campaign/decks/deck-views';
import {
	hasAction,
	hasActionAbility,
	hasCuratedTag,
	hasHealth,
	hasSanity,
	hasTag,
	hasTrait,
	hasWildIcon,
	levelBetween,
	typeWithTrait,
	usesCharges
} from '$lib/campaign/utils/card-filters';
import {
	PARALLEL_BACK_SPLASHES,
	PARALLEL_BACK_TRAITS,
	REGULAR_BACK_TRAITS,
	type TraitAccess
} from '$lib/campaign/profile/widgets/investigators';
import { cardByCode } from '$lib/card-data';
import type { CardCount } from '$lib/profile/profile-types';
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
		decksRunning: (code: CardCode): CountedDecks => ({
			...countedDecks(
				deckSource(c),
				chosen.find((x) => x.code === code)?.decks ?? 0,
				(d) => !!d.chosenCards?.includes(code)
			),
			...(later
				? {
						figure: (d) =>
							d.chosenLater?.includes(code)
								? m.investigators_chosen_later()
								: m.investigators_chosen_start()
					}
				: {})
		})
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
			const usable = usableCards(inv(c), back);
			const either = eitherBack.includes(inv(c));
			return {
				...utilizationItems(
					(card) => usable.has(card.code) && predicate(card, inv(c)),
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

/** The owned cards of a trait that a back lets in, no neutral ones. Where the trait is access only, not
 *  those of the investigator's class either, and where it is parallel only, not those the regular back
 *  takes. */
const traitGrid = (
	back: CardBack,
	{ trait, accessOnly, parallelOnly, eitherBack }: TraitAccess
): WidgetRenderer => {
	const ofTrait = trait === 'seal' ? hasTag('se') : hasTrait(trait);
	const ofOwnClass = (card: Card, investigator: CardCode) =>
		cardClasses(card).includes(investigatorClass(investigator));
	return backGrid(
		back,
		(card, investigator) =>
			ofTrait(card) &&
			isOfClass(card) &&
			!(accessOnly?.includes(investigator) && ofOwnClass(card, investigator)) &&
			!(parallelOnly?.includes(investigator) && usableCards(investigator).has(card.code)),
		eitherBack
	);
};

/** The events of a trait an investigator's parallel front does something with: those either back takes,
 *  no neutral ones, lit by the decks with that front. */
const parallelFrontEvents = (
	trait: string,
	pred: (card: Card) => boolean = () => true
): WidgetRenderer => {
	const ofTrait = typeWithTrait(CardType.Event, trait);
	return ofParallel(
		widget(CardSetView, (c) => {
			const backs = [usableCards(inv(c)), usableCards(inv(c), 'parallel')];
			return {
				...utilizationItems(
					(card) =>
						ofTrait(card) &&
						pred(card) &&
						isOfClass(card) &&
						backs.some((usable) => usable.has(card.code)),
					countStats(ranOnFront(c, 'parallel')),
					c.payload.settings.ownedProducts,
					null
				),
				decksRunning: decksOnFront(c, 'parallel')
			};
		})
	);
};

const isNotFast = (card: Card): boolean => !card.fast;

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
	const usable = usableCards(inv(c));
	const isTome = typeWithTrait(CardType.Asset, 'tome');
	return utilization(c, (card) => usable.has(card.code) && isTome(card));
});

/** The cards meeting `pred` a back lets in. */
const usableOf =
	(back: CardBack, pred: (card: Card) => boolean) =>
	(investigator: CardCode): ReadonlySet<CardCode> =>
		new Set(
			[...usableCards(investigator, back)].filter((code) => {
				const card = cardByCode(code);
				return !!card && pred(card);
			})
		);

const isAsset = (card: Card): boolean => card.cardType === CardType.Asset;
const isEvent = (card: Card): boolean => card.cardType === CardType.Event;
/** An asset to soak damage or horror. */
const isSoakAsset = (card: Card): boolean =>
	isAsset(card) && (hasHealth(1)(card) || hasSanity(1)(card));

/** Events with any of these traits, no neutral ones. */
const eventsOf = (...traits: string[]) => {
	const ofTraits = typeWithTrait(CardType.Event, ...traits);
	return (card: Card): boolean => ofTraits(card) && isOfClass(card);
};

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
	akachiCharges: backGrid('regular', usesCharges),
	yorickAssets: backTiles('regular', usableOf('regular', isAsset)),
	yorickSoakAssets: backGrid('regular', (card) => isSoakAsset(card) && !hasTrait('ally')(card)),
	allyUsage: backGrid('regular', typeWithTrait(CardType.Asset, 'ally')),
	tommySoakAssets: backGrid('regular', isSoakAsset),
	ritaEvade: backGrid('regular', hasAction(BasicAction.Evade)),
	ursulaInvestigate: backGrid('regular', hasAction(BasicAction.Investigate)),
	healsHorror: backGrid('regular', hasTag('hh')),
	healsDamage: backGrid('regular', hasTag('hd')),
	parleyUsage: backGrid('regular', hasTag('pa')),
	joeInsightEvents: backGrid('regular', eventsOf('insight')),
	joeTools: backGrid(
		'regular',
		(card) => isAsset(card) && isOfClass(card) && hasTrait('tool')(card)
	),
	prestonServices: backGrid('regular', (card) => isOfClass(card) && hasTrait('service')(card)),
	mandyDeckSearch: backGrid('regular', hasCuratedTag('deckSearch')),
	mandyEncounterDeckSearch: backGrid('regular', hasCuratedTag('encounterDeckSearch')),
	marieDoomPlay: backGrid('regular', hasCuratedTag('doomPlay')),
	marieSpellActions: backGrid(
		'regular',
		(card) => hasTrait('spell')(card) && isOfClass(card) && hasActionAbility(card)
	),
	agathaEvents: backGrid('regular', eventsOf('spell', 'insight')),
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
