import {
	BasicAction,
	CardType,
	Slot,
	type Card,
	type CardClass,
	type CardCode
} from '@5argon/arkham-kohaku';
import { pageProducts } from './tracked-chapter';
import {
	canonCardCode,
	cardClasses,
	investigatorClass,
	investigatorIdentities,
	parallelPrinting
} from '$lib/campaign/decks/card-identity';
import { trackedInvestigatorRoster } from '$lib/campaign/decks/investigator-views';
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
	isFast,
	eventWithAction,
	healsAny,
	hasAction,
	hasHealth,
	hasTrait,
	hasWildIcon,
	addsTwoCurses,
	findsSkull,
	isSkullPayoff,
	isSelfExhaustingAsset,
	isExpendableAsset,
	isSelfDiscardingAsset,
	isValueAlly,
	isTestless,
	isSkillCard,
	isSpellEventForAction,
	isSpellAssetForAction,
	isSoakAsset,
	soaksFourOrMore,
	paysOffDefeat,
	forcesElderSign,
	findsElderSign,
	isToughAsset,
	preventsDefeat,
	hurtsYourself,
	gainsResources,
	givesPassiveBoost,
	isBigSpending,
	isAnyEvadePayoff,
	assetWithAction,
	healsDamageFromInvestigatorOrAlly,
	healsInvestigatorDamage,
	isBigMoney,
	actionAssetWithOtherCost,
	startsWithUses,
	isEvadePayoff,
	healsHorrorFromInvestigatorOrAlly,
	isSuccessfulEvadePayoff,
	isSuccessfulInvestigationPayoff,
	discoversClueEvent,
	reachesConnectingEvent,
	attachesToLocationEvent,
	isDiscardPayoff,
	worksWithBless,
	discardsFromHand,
	skillActsOnCommitOrReveal,
	skillWithResultBonus,
	isUnconditionalEvent,
	discoversClues,
	discoversCluesWhileEngaged,
	wantsEnemyAround,
	worksWithCurse,
	playsOtherFromDiscard,
	playsItselfFromDiscard,
	returnsFromDiscard,
	engageForAction,
	fightAssetForAction,
	fightEventForAction,
	performsEvade,
	evadesOrExhaustsEnemy,
	isEvasionSucceedBy,
	isActionsPerformedPayoff,
	assetWithSkillTest,
	hasTwoEffectiveIcons,
	assetWithActionAbility,
	isActionCountPayoff,
	isInvestigationSucceedBy,
	isClueDropping,
	isNotFast,
	lacksTrait,
	ofCardType,
	isNotPermanent,
	levelBetween,
	typeWithTrait,
	healsDamage,
	healsHorror,
	leavesPlayItself,
	isClueDropPayoff,
	placesOwnClue,
	isHurtPayoff,
	isDirectHorrorPayoff,
	isDamageOnYouPayoff,
	isSucceedByPayoff,
	raisesSuccessMargin,
	isPlayedEvent,
	isZeroCostEvent,
	isFastEvent,
	lacksClass,
	lacksSlot
} from '$lib/campaign/utils/card-filters';
import { hasTag, hasTagWhere, lacksTag, lacksTagWhere } from '$lib/campaign/utils/card-tags';
import { eitherUpgrades, upgradesOfForms, type Upgrades } from '$lib/campaign/utils/card-forms';
import {
	accessOf,
	allOf,
	allQueries,
	anyOf,
	noneOf,
	oneOf,
	queried,
	ruleOf,
	searchQueryOf,
	type CardFilter
} from '$lib/campaign/utils/card-query';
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
import type { CardFront } from '$lib/campaign/decks/specialists';
import CardUtilizationView from '../cards/CardUtilizationView.svelte';
import PlayerCardUsageView from '../cards/PlayerCardUsageView.svelte';
import ChosenCardsView from '../investigators/detail/ChosenCardsView.svelte';
import TeammatesView from '../investigators/detail/TeammatesView.svelte';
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
import {
	widget,
	type CardSearch,
	type RenderContext,
	type WidgetRenderer
} from './widget-renderer';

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

/** The investigators played alongside the page's, among every other one owned, played or played
 *  alongside. */
const teammates: WidgetRenderer = widget(TeammatesView, (c) => {
	const source = deckSource(c);
	const teamed = new Set(source.decks.flatMap((d) => d.teammates ?? []));
	const listed = new Set(
		trackedInvestigatorRoster(pageProducts(c), null, c.payload.investigatorCareers).map(
			(r) => r.card.code
		)
	);
	return {
		investigator: inv(c),
		roster: investigatorIdentities().filter(
			(card) => card.code !== inv(c) && (listed.has(card.code) || teamed.has(card.code))
		),
		source
	};
});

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

/** The investigator a back is, to search the cards it takes on arkham.build: their code, or the
 *  parallel's. */
const accessOn = (investigator: CardCode, back: CardBack): string =>
	accessOf(
		back === 'parallel' ? (parallelPrinting(investigator)?.code ?? investigator) : investigator
	);

const backAccess = (c: RenderContext, back: CardBack): string => accessOn(inv(c), back);

/** A back's search for a query read when the widget renders: whether a query says its cards exactly can
 *  depend on the profile's taboo setting. */
const backSearch =
	(back: CardBack, query: () => string | undefined) =>
	(c: RenderContext): CardSearch | null => {
		const q = query();
		return q === undefined ? null : { scope: backAccess(c, back), query: q };
	};

/** The cards of a back as tiles, filled by the decks with it; `cls` when they are of one class. With
 *  `query`, the BuildQL that says them on the back. */
const backTiles = (
	back: CardBack,
	cards: (investigator: CardCode) => ReadonlySet<CardCode>,
	cls: CardClass | null = null,
	query: () => string | undefined = () => undefined
): WidgetRenderer =>
	ofBack(back, {
		...widget(PlayerCardUsageView, (c) => ({
			...cardsOfBack(c, back, cards(inv(c))),
			trackedProducts: pageProducts(c),
			cls
		})),
		search: backSearch(back, query)
	});

/** The cards a back lets in as a form meeting `pred`, by canonical code, with the decks their counts
 *  take: a customizable card only by the upgrades the investigator can take that meet it. */
const usableUpgradesOf =
	(back: CardBack, pred: (form: Card, investigator: CardCode) => boolean) =>
	(investigator: CardCode): ReadonlyMap<CardCode, Upgrades> =>
		new Map(
			[...usableForms(investigator, back)].flatMap(([code, forms]) => {
				const meeting = forms.filter((form) => pred(form, investigator));
				return meeting.length ? [[code, upgradesOfForms(meeting)] as const] : [];
			})
		);

/** The cards a back lets in as a form meeting `pred`, by canonical code. */
const usableOf =
	(back: CardBack, pred: (form: Card, investigator: CardCode) => boolean) =>
	(investigator: CardCode): ReadonlySet<CardCode> =>
		new Set(usableUpgradesOf(back, pred)(investigator).keys());

/** Both decks' takes on a card: every deck if either takes every deck, else the options of both. */
const bothUpgrades = (a: Upgrades | undefined, b: Upgrades | undefined): Upgrades | undefined =>
	a === undefined ? b : b === undefined ? a : eitherUpgrades(a, b);

/** The owned cards meeting `predicate` that a back lets in, lit by the decks with it, or by every deck
 *  for an investigator of `eitherBack`. */
const backGrid = (
	back: CardBack,
	predicate: ((card: Card, investigator: CardCode) => boolean) & { buildQl?: string },
	eitherBack: readonly CardCode[] = [],
	search: WidgetRenderer['search'] = backSearch(back, () => predicate.buildQl),
	rule: WidgetRenderer['rule'] = (investigator) =>
		investigator ? ruleOf(accessOn(investigator, back), predicate as CardFilter) : null
): WidgetRenderer =>
	ofBack(back, {
		search,
		rule,
		cards: (investigator) =>
			investigator ? usableOf(back, predicate)(investigator) : new Set<CardCode>(),
		...widget(CardSetView, (c) => {
			const usable = usableUpgradesOf(back, predicate)(inv(c));
			const upgradesOf = (card: Card): Upgrades => usable.get(card.code) ?? 'any';
			const either = eitherBack.includes(inv(c));
			return {
				...utilizationItems(
					(card) => usable.has(card.code),
					either ? cardStatsOf(c) : countStats(ranOnBack(c, back)),
					pageProducts(c),
					null,
					upgradesOf
				),
				decksRunning: either ? decksRunning(c, upgradesOf) : decksOnBack(c, back, upgradesOf)
			};
		})
	});

/** A card of a class or more; anyone can take a neutral one. */
const isOfClass: CardFilter = queried(
	(card) => !cardClasses(card).includes('neutral'),
	noneOf('cls', ['neutral'])
);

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
		eitherBack,
		// BuildQL can't say "with seal", what only the parallel back takes, nor a trait an upgrade gives
		// (Runic Axe's Relic).
		(c) =>
			trait === 'seal' || parallelOnly?.includes(inv(c)) || hasTrait(trait).buildQl === undefined
				? null
				: {
						scope: backAccess(c, back),
						query: allQueries(
							oneOf('tr', [trait]),
							accessOnly?.includes(inv(c))
								? noneOf('cls', [investigatorClass(inv(c)), 'neutral'])
								: ''
						)!
					},
		(investigator) => {
			if (!investigator || trait === 'seal') return null;
			const rule = searchQueryOf({
				scope: accessOn(investigator, back),
				query: allQueries(
					oneOf('tr', [trait]),
					accessOnly?.includes(investigator)
						? noneOf('cls', [investigatorClass(investigator), 'neutral'])
						: '',
					parallelOnly?.includes(investigator) ? `ia != ${JSON.stringify(investigator)}` : ''
				)!
			});
			return { rule };
		}
	);
};

/** The cards an investigator's parallel front does something with: those either back takes that meet
 *  `filter`, lit by the decks with that front. */
/** The backs a page's investigator builds on: the parallel's too when the profile owns it. */
const ownedBacks = (c: RenderContext): CardBack[] =>
	ownedParallel(c) ? ['regular', 'parallel'] : ['regular'];

/** The cards meeting `filter` on either back, and their search on the backs the profile owns. */
const eitherBackCards = (
	filter: CardFilter
): Pick<WidgetRenderer, 'cards' | 'rule' | 'search'> => ({
	// Either back, as where the profile owns the parallel.
	cards: (investigator) =>
		new Set(
			investigator
				? (['regular', 'parallel'] as const).flatMap((back) => [
						...usableOf(back, filter)(investigator)
					])
				: []
		),
	rule: (investigator) => {
		if (!investigator) return null;
		const backs = [
			...new Set([accessOn(investigator, 'regular'), accessOn(investigator, 'parallel')])
		];
		return ruleOf(backs.length > 1 ? `(${backs.join(' | ')})` : backs[0], filter);
	},
	search: (c) =>
		filter.buildQl === undefined
			? null
			: {
					scope:
						ownedBacks(c).length > 1
							? `(${backAccess(c, 'regular')} | ${backAccess(c, 'parallel')})`
							: backAccess(c, 'regular'),
					query: filter.buildQl
				}
});

/** The cards meeting `filter` on a back the profile owns, and the decks their counts take. */
const onOwnedBacks = (c: RenderContext, filter: CardFilter) => {
	const backs = ownedBacks(c).map((back) => usableUpgradesOf(back, filter)(inv(c)));
	const upgradesOf = (card: Card): Upgrades =>
		backs.reduce<Upgrades | undefined>(
			(both, usable) => bothUpgrades(both, usable.get(card.code)),
			undefined
		) ?? 'any';
	return {
		has: (card: Card) => backs.some((usable) => usable.has(card.code)),
		upgradesOf
	};
};

/** The cards meeting `filter` that a front does something with, on either back it may go with, lit by
 *  the decks with that front. The parallel front's is left out where the parallel isn't owned. */
const frontCards = (front: CardFront, filter: CardFilter): WidgetRenderer => {
	const renderer: WidgetRenderer = {
		...eitherBackCards(filter),
		...widget(CardSetView, (c) => {
			const owned = onOwnedBacks(c, filter);
			return {
				...utilizationItems(
					owned.has,
					countStats(ranOnFront(c, front)),
					pageProducts(c),
					null,
					owned.upgradesOf
				),
				decksRunning: decksOnFront(c, front, owned.upgradesOf)
			};
		})
	};
	return front === 'parallel' ? ofParallel(renderer) : renderer;
};

/** The cards meeting `filter` on either back, lit by every deck, whichever front: for what both fronts
 *  want, so their uses add up. */
const everyDeckCards = (filter: CardFilter): WidgetRenderer => ({
	...eitherBackCards(filter),
	...widget(CardSetView, (c) => {
		const owned = onOwnedBacks(c, filter);
		return {
			...utilizationItems(owned.has, cardStatsOf(c), pageProducts(c), null, owned.upgradesOf),
			decksRunning: decksRunning(c, owned.upgradesOf)
		};
	})
});

const parallelFrontCards = (filter: CardFilter): WidgetRenderer => frontCards('parallel', filter);

/** The events of a trait an investigator's parallel front does something with. */
const parallelFrontEvents = (trait: string, pred?: CardFilter): WidgetRenderer =>
	parallelFrontCards(
		pred ? allOf(typeWithTrait(CardType.Event, trait), pred) : typeWithTrait(CardType.Event, trait)
	);

const inExtraDeck = (c: RenderContext): CardCount[] =>
	careerOf(c.payload, c.investigator)?.extraDeck ?? [];

/** The Ally assets parallel Jim Culver's spirit deck can hold, level 0–2 of any class, lit by the decks
 *  that had each in theirs. */
const spiritDeckAlly = allOf(typeWithTrait(CardType.Asset, 'ally'), isOfClass, levelBetween(0, 2));
const jimSpiritDeck = ofParallel({
	search: () => (spiritDeckAlly.buildQl ? { scope: null, query: spiritDeckAlly.buildQl } : null),
	...widget(CardSetView, (c) => {
		return {
			...utilizationItems(spiritDeckAlly, countStats(inExtraDeck(c)), pageProducts(c), null),
			decksRunning: (printing: CardCode) => {
				const code = canonCardCode(printing);
				const total = inExtraDeck(c).find((x) => x.code === code)?.decks;
				return countedDecks(deckSource(c), total ?? 0, (d) => !!d.extraDeck?.includes(code));
			}
		};
	})
});

/** The Tome assets Daisy Walker's regular back takes, lit by every deck of hers. */
const tomeAsset = typeWithTrait(CardType.Asset, 'tome');
const daisyTomes: WidgetRenderer = {
	...widget(CardUtilizationView, (c) => {
		const usable = usableOf('regular', tomeAsset)(inv(c));
		return utilization(c, (card) => usable.has(card.code));
	}),
	search: backSearch('regular', () => tomeAsset.buildQl)
};

const isAsset = ofCardType(CardType.Asset);
const isEvent = ofCardType(CardType.Event);
const isSkill = ofCardType(CardType.Skill);
/** An asset to soak damage or horror. */
/** Cards of a class or more, of these levels. */
const classLevels = (min: number, max: number): CardFilter =>
	allOf(isOfClass, levelBetween(min, max));

/** The cards a back takes that meet `filter`, as tiles, with the search that says them. */
const backTilesOf = (back: CardBack, filter: CardFilter): WidgetRenderer =>
	backTiles(back, usableOf(back, filter), null, () => filter.buildQl);

/** The events either back takes as tiles, filled by every deck: Wendy Adams's amulet and the others'
 *  own abilities have nothing to do with the back. */
const eventUsage: WidgetRenderer = {
	search: backSearch('regular', () => isEvent.buildQl),
	...widget(PlayerCardUsageView, (c) => {
		const backs: CardBack[] = ownedParallel(c) ? ['regular', 'parallel'] : ['regular'];
		return {
			cardStats: cardStatsOf(c),
			trackedProducts: pageProducts(c),
			cls: null,
			usable: new Set(backs.flatMap((back) => [...usableOf(back, isEvent)(inv(c))])),
			decksRunning: decksRunning(c)
		};
	})
};

/** The renderers of the investigators' own widgets, by widget id. */
export const INVESTIGATOR_RENDERERS: Record<string, WidgetRenderer> = {
	supportTeammates: teammates,
	...Object.fromEntries(
		REGULAR_BACK_TRAITS.map((access) => [access.id, traitGrid('regular', access)])
	),
	markHealth: backGrid('regular', hasHealth(2)),
	minhWildIcons: backGrid('regular', hasWildIcon),
	eventUsage,
	akachiCharges: backGrid('regular', hasTag('uses-starting-charge')),
	assetUsage: backTilesOf('regular', isAsset),
	yorickExpendableAssets: backGrid('regular', isExpendableAsset),
	yorickSelfDiscardingAssets: backGrid('regular', isSelfDiscardingAsset),
	leoValueAllies: backGrid('regular', isValueAlly),
	leoAllySupport: backGrid('regular', hasTag('c-ally-support')),
	movementCards: backGrid('regular', hasTag('c-mobility')),
	calvinToughAssets: backGrid('regular', isToughAsset),
	calvinDefeatPrevention: backGrid('regular', preventsDefeat),
	calvinSelfHarm: backGrid('regular', hurtsYourself),
	calvinNearDeath: backGrid('regular', hasTag('c-near-death')),
	tankingCards: backGrid('regular', hasTag('c-tank')),
	healHorrorPayoff: backGrid('regular', hasTag('timing-after-heal-horror')),
	healDamagePayoff: backGrid('regular', hasTag('timing-after-heal-damage')),
	mateoElderSign: frontCards('regular', forcesElderSign),
	joe2InvestigateAssets: backGrid('regular', assetWithAction(BasicAction.Investigate)),
	joe2InvestigateEvents: backGrid('regular', eventWithAction(BasicAction.Investigate)),
	joe2DrawTrigger: backGrid('regular', hasTag('timing-after-draw-self')),
	joe2HandDiscard: backGrid('regular', discardsFromHand),
	joe2BigHand: backGrid('regular', hasTag('c-big-hand')),
	dexter2FastAssets: backGrid('regular', allOf(ofCardType(CardType.Asset), isFast)),
	dexter2CheapAssets: backGrid('regular', allOf(ofCardType(CardType.Asset), costsBetween(0, 2))),
	dexter2UsesAssets: backGrid('regular', allOf(ofCardType(CardType.Asset), startsWithUses)),
	isabelleSkills: backGrid('regular', ofCardType(CardType.Skill)),
	isabelleHealsHorror: backGrid('regular', healsHorror),
	isabelleHorrorPayoff: backGrid('regular', isDirectHorrorPayoff),
	tommy2FirearmAssets: backGrid('regular', typeWithTrait(CardType.Asset, 'firearm')),
	tommy2FirearmSupport: backGrid(
		'regular',
		allOf(hasTag('trait-support-firearm', 'uses-support-ammo'), lacksTrait('firearm'))
	),
	carolyn2HorrorTaking: backGrid('regular', hasTag('c-self-horror', 'horror-to-investigator')),
	andreExtraActions: backGrid('regular', hasTag('c-extra-actions')),
	andreActionPayoff: backGrid('regular', isActionCountPayoff),
	andreSucceedBy: backGrid('regular', isSucceedByPayoff),
	andreSucceedBySupport: backGrid('regular', raisesSuccessMargin),
	marie2DamageTaking: backGrid('regular', hasTag('c-self-damage', 'damage-to-investigator')),
	marie2DamagePayoff: backGrid('regular', isDamageOnYouPayoff),
	marie2HealsDamage: backGrid('regular', healsInvestigatorDamage),
	marie2Charges: backGrid('regular', hasTag('uses-starting-charge')),
	miguelNonFastEvents: backGrid('regular', allOf(isPlayedEvent, isNotFast)),
	miguelFightEvents: backGrid('regular', eventWithAction(BasicAction.Fight)),
	miguelInvestigateEvents: backGrid('regular', eventWithAction(BasicAction.Investigate)),
	miguelClueEvents: backGrid('regular', discoversClueEvent),
	miguelRangeEvents: backGrid(
		'regular',
		allOf(
			reachesConnectingEvent,
			anyOf(lacksTag('action-bold-evade'), hasAction(BasicAction.Fight))
		)
	),
	miguelAttachEvents: backGrid('regular', attachesToLocationEvent),
	daniela2Healing: backGrid('regular', healsAny),
	daniela2FightEvents: backGrid('regular', eventWithAction(BasicAction.Fight)),
	daniela2FightAssets: backGrid('regular', assetWithAction(BasicAction.Fight)),
	zoeyElderSign: frontCards('regular', forcesElderSign),
	zoeyTokenManipulation: frontCards('regular', findsElderSign),
	mateoTokenManipulation: frontCards('regular', findsElderSign),
	mateoBless: frontCards('parallel', worksWithBless),
	allyUsage: backGrid('regular', typeWithTrait(CardType.Asset, 'ally')),
	tommySoakNonAllies: backGrid('regular', allOf(isSoakAsset, lacksTrait('ally'))),
	tommyBigSoak: backGrid('regular', soaksFourOrMore),
	tommyDefeatPayoff: backGrid('regular', paysOffDefeat),
	evadeActionUsage: backGrid('regular', performsEvade),
	evadePayoffUsage: backGrid('regular', isAnyEvadePayoff),
	successfulEvadePayoffUsage: backGrid('regular', isSuccessfulEvadePayoff),
	successfulInvestigationPayoffUsage: backGrid('regular', isSuccessfulInvestigationPayoff),
	tonyFightAssets: backGrid('regular', fightAssetForAction),
	tonyFightEvents: backGrid('regular', fightEventForAction),
	tonyEngageCards: backGrid('regular', engageForAction),
	lukeFightEvents: backGrid('regular', eventWithAction(BasicAction.Fight)),
	lukeEvadeEvents: backGrid('regular', eventWithAction(BasicAction.Evade)),
	lukeInvestigateEvents: backGrid('regular', eventWithAction(BasicAction.Investigate)),
	lukeClueEvents: backGrid('regular', discoversClueEvent),
	lukeRangeEvents: backGrid('regular', reachesConnectingEvent),
	lukeAttachEvents: backGrid('regular', attachesToLocationEvent),
	covenantUsage: everyDeckCards(hasTrait('covenant')),
	trishClues: backGrid('regular', discoversClues),
	silasCommitRevealSkills: backGrid('regular', skillActsOnCommitOrReveal),
	silasResultSkills: backGrid('regular', skillWithResultBonus),
	danielaThorns: backGrid('regular', hasTag('c-thorns')),
	danielaAttackCancel: backGrid('regular', hasTag('cancel-attack')),
	unconditionalEvents: backGrid('regular', isUnconditionalEvent),
	normanDrawTrigger: backGrid('regular', hasTag('timing-after-draw-self')),
	joeUnconditionalInsights: backGrid('regular', allOf(isUnconditionalEvent, hasTrait('insight'))),
	patriceUnconditionalEvents: backGrid('regular', isUnconditionalEvent),
	normanSkills: backGrid('regular', ofCardType(CardType.Skill)),
	trishClueConsequence: backGrid('regular', hasTag('c-discover-clue-consequence')),
	trishCluesWhileEngaged: backGrid('regular', discoversCluesWhileEngaged),
	trishEvadePayoff: backGrid('regular', isAnyEvadePayoff),
	trishEnemyPresence: backGrid('regular', wantsEnemyAround),
	patricePlayOtherFromDiscard: backGrid('regular', playsOtherFromDiscard),
	patriceDilemma: backGrid('regular', hasTrait('dilemma')),
	patriceSelfFromDiscard: backGrid('regular', playsItselfFromDiscard),
	patriceDiscardPayoff: backGrid('regular', isDiscardPayoff),
	patriceRecursion: backGrid('regular', returnsFromDiscard),
	patriceHandDiscard: backGrid('regular', discardsFromHand),
	patriceSmallHand: backGrid('regular', hasTag('c-small-hand')),
	patriceWild: backGrid('regular', hasWildIcon),
	evadeConsequenceUsage: backGrid('regular', hasTag('c-evade-consequence')),
	kymaniEvasion: backGrid('regular', evadesOrExhaustsEnemy),
	kymaniSucceedBy: backGrid('regular', isEvasionSucceedBy),
	kymaniActionPayoff: backGrid('regular', isActionsPerformedPayoff),
	aminaSkillTestAssets: backGrid('regular', assetWithSkillTest),
	aminaActionAssets: backGrid('regular', assetWithActionAbility),
	aminaActionCostAssets: backGrid('regular', actionAssetWithOtherCost),
	kymaniExtraActions: backGrid('regular', hasTag('c-extra-actions')),
	skidsActionPayoff: backGrid('regular', isActionCountPayoff),
	skidsExtraActions: backGrid('regular', hasTag('c-extra-actions')),
	ursulaInvestigate: backGrid('regular', hasAction(BasicAction.Investigate)),
	healsHorror: backGrid('regular', healsHorrorFromInvestigatorOrAlly),
	healsDamage: backGrid('regular', healsDamage),
	vincentHealsDamage: backGrid('regular', healsDamageFromInvestigatorOrAlly),
	parleyUsage: backGrid('regular', hasTag('c-parley')),
	joeInsightEvents: backGrid('regular', typeWithTrait(CardType.Event, 'insight')),
	kateScienceAssets: backGrid('regular', typeWithTrait(CardType.Asset, 'science')),
	kateLeavingAssets: backGrid(
		'regular',
		allOf(typeWithTrait(CardType.Asset, 'science', 'tool'), leavesPlayItself)
	),
	kateClueDropPayoff: backGrid('regular', isClueDropPayoff),
	kateClueDropping: backGrid('regular', placesOwnClue),
	kohakuBless: backGrid('regular', worksWithBless),
	kohakuCurse: backGrid('regular', worksWithCurse),
	kohakuBlessAndCurse: backGrid('regular', allOf(hasTag('c-bless'), hasTag('c-curse'))),
	hankThorns: backGrid(
		'regular',
		anyOf(
			hasTag('c-thorns'),
			allOf(
				hasTag('timing-when-enemy-attacks'),
				hasTag('damage-to-enemy-your-location', 'damage-redirect-attack')
			)
		)
	),
	hankHurtPayoff: backGrid('regular', isHurtPayoff),
	marionZeroCostEvents: backGrid('regular', isZeroCostEvent),
	marionFastEvents: backGrid('regular', isFastEvent),
	michaelFirearmSupport: backGrid(
		'regular',
		allOf(hasTag('trait-support-firearm', 'uses-support-ammo'), lacksTrait('firearm'))
	),
	agathaOffClassInsights: backGrid(
		'regular',
		allOf(typeWithTrait(CardType.Event, 'insight'), lacksClass('seeker', 'neutral'))
	),
	agathaOffClassSpells: backGrid(
		'regular',
		allOf(typeWithTrait(CardType.Event, 'spell'), lacksClass('mystic', 'neutral'))
	),
	toolAssetUsage: backGrid('regular', typeWithTrait(CardType.Asset, 'tool')),
	bobItems: backGrid('regular', typeWithTrait(CardType.Asset, 'item')),
	aminaAssets: backGrid('regular', allOf(isAsset, costsBetween(3, Infinity))),
	darrellEvidence: backGrid('regular', hasTag('c-evidence')),
	darrellShroudReduction: backGrid('regular', hasTag('location-shroud-reduction')),
	darrellDifficultyReduction: backGrid(
		'regular',
		hasTag('test-difficulty-reduce', 'enemy-value-fight-reduction', 'enemy-value-evade-reduction')
	),
	// A chaos token is a game effect too. The card goes beneath her, which a permanent can't.
	dianaCancel: backGrid(
		'regular',
		allOf(hasTag('c-cancel-effect', 'cancel-chaos'), isNotPermanent)
	),
	dianaIgnore: backGrid(
		'regular',
		allOf(hasTag('c-ignore-effect', 'c-ignore-token'), isNotPermanent)
	),
	gloriaEncounterDeckLook: backGrid(
		'regular',
		hasTag('deck-look-encounter', 'deck-search-encounter')
	),
	nathanielFightEvents: backGrid('regular', eventWithAction(BasicAction.Fight)),
	nathanielDamageEvents: backGrid('regular', allOf(isEvent, hasTag('c-automatic-damage'))),
	harveyDraws: backGrid(
		'regular',
		allOf(hasTag('c-draw'), lacksTag('timing-phase-upkeep-draw-resource'))
	),
	harveyBigHand: backGrid('regular', hasTag('c-big-hand')),
	harveyHandDiscard: backGrid('regular', discardsFromHand),
	georgeHandDiscard: backGrid(
		'regular',
		allOf(discardsFromHand, lacksTagWhere('cost-discard-card', { exile: true }))
	),
	georgeDiscardPayoff: backGrid('regular', isDiscardPayoff),
	georgeRecursion: backGrid('regular', returnsFromDiscard),
	georgeStash: backGrid('regular', hasTag('deck-draw-attached')),
	patriceStash: backGrid('regular', hasTag('deck-draw-attached')),
	lolaPassiveBoost: backGrid('regular', allOf(ofCardType(CardType.Asset), givesPassiveBoost)),
	danielaAttackRedirect: backGrid('regular', hasTag('tank-redirect-attack')),
	jacquelineTokenReveal: backGrid(
		'regular',
		hasTag('c-token-reveal', 'condition-additional-tokens-revealed')
	),
	luciusPrecision: backGrid('regular', hasTag('c-precision')),
	luciusSucceedBy: backGrid('regular', isEvasionSucceedBy),
	luciusEvadeActions: backGrid('regular', performsEvade),
	luciusEvadePayoff: backGrid('regular', isEvadePayoff),
	winifredSucceedBy: backGrid('regular', hasTag('c-succeed-by')),
	stellaFailBenefit: backGrid('regular', hasTag('c-fail-benefit')),
	prestonServices: backGrid('regular', hasTrait('service')),
	mandyDeckSearch: backGrid('regular', hasTag('c-deck-search')),
	mandyEncounterDeckSearch: backGrid('regular', hasTag('deck-search-encounter')),
	doomPlay: backGrid('regular', hasTag('c-doom-play')),
	marieSpellEvents: backGrid('regular', isSpellEventForAction),
	marieSpellAssets: backGrid('regular', isSpellAssetForAction),
	maryBless: backGrid('regular', worksWithBless),
	skillUsage: backTilesOf('regular', isSkill),
	agathaEvents: backGrid('regular', typeWithTrait(CardType.Event, 'spell', 'insight')),
	agathaSeal: backGrid('regular', hasTag('c-seal')),
	agathaCancel: backGrid('regular', hasTag('cancel-chaos')),
	agathaIgnore: backGrid('regular', hasTag('c-ignore-token')),
	charlieLevel1To2: backTilesOf('regular', allOf(classLevels(1, 2), lacksTrait('ally'))),
	wilsonToolTests: backGrid('regular', allOf(assetWithSkillTest, hasTrait('tool'))),
	wilsonActionToolsWeapons: backGrid(
		'regular',
		allOf(assetWithActionAbility, hasTrait('tool', 'weapon'))
	),
	wilsonUnlimitedActionToolsWeapons: backGrid(
		'regular',
		allOf(assetWithActionAbility, hasTrait('tool', 'weapon'), lacksTag('c-uses'))
	),
	wilsonHandFreeActionToolsWeapons: backGrid(
		'regular',
		allOf(assetWithActionAbility, hasTrait('tool', 'weapon'), lacksSlot(Slot.Hand, Slot.HandX2))
	),
	charlieCreatureAllies: backGrid(
		'regular',
		allOf(typeWithTrait(CardType.Asset, 'ally'), hasTrait('creature'))
	),
	charlieExhaustAllies: backGrid(
		'regular',
		allOf(typeWithTrait(CardType.Asset, 'ally'), hasTag('c-cost-exhaust-self'))
	),
	charlieTwoIconAllies: backGrid(
		'regular',
		allOf(typeWithTrait(CardType.Asset, 'ally'), hasTwoEffectiveIcons)
	),
	lolaLevel3: backTilesOf('regular', classLevels(3, 3)),
	lolaParallelLevel3To4: backTilesOf('parallel', classLevels(3, 4)),
	lilyDisciplines: chosenCardScans,
	rolandDirectives: ofParallel(chosenCardScans),
	parallelSpecialists: specialistUsage('parallel'),
	jimSpiritDeck,
	agnesSpellEvents: parallelFrontEvents('spell'),
	agnesCostlySpellEvents: parallelFrontEvents('spell', costsBetween(2, Infinity)),
	agnesHorrorTaking: backGrid('regular', hasTag('c-self-horror')),
	zoeyEngage: backGrid(
		'regular',
		anyOf(
			hasTag('enemy-engage-with-you', 'enemy-engage-with-you-multiple'),
			hasTagWhere('action-additional', { canOnlyBeUsedTo: 'engage' })
		)
	),
	rexSucceedBy: backGrid('regular', isInvestigationSucceedBy),
	bigMoneyUsage: backGrid('regular', isBigMoney),
	skidsResourceGain: everyDeckCards(gainsResources),
	bobResourceGain: backGrid('regular', gainsResources),
	bigSpendingUsage: backGrid('regular', isBigSpending),
	testlessCards: backGrid('regular', isTestless),
	statFreeSupport: backGrid('regular', hasTag('c-support')),
	dianaSkills: backGrid(
		'regular',
		allOf(
			isSkillCard,
			hasTag('c-cancel-effect', 'cancel-chaos', 'c-ignore-effect', 'c-ignore-token')
		)
	),
	rexClueDropping: parallelFrontCards(isClueDropping),
	rexTwoCurses: parallelFrontCards(addsTwoCurses),
	jimFindsSkull: backGrid('regular', findsSkull),
	jimSkullPayoff: backGrid('regular', isSkullPayoff),
	jimCurses: parallelFrontCards(worksWithCurse),
	peteExhaustingAssets: backGrid('regular', isSelfExhaustingAsset),
	// His Red Tape makes one fast.
	rolandInsightEvents: parallelFrontEvents('insight', allOf(isPlayedEvent, isNotFast)),
	rolandTacticEvents: parallelFrontEvents('tactic', allOf(isPlayedEvent, isNotFast)),
	daisyTomes,
	secondaryClassUsage: {
		// A card of the secondary class that the investigator's own class takes too (a multi-class
		// one) is in the search, not in the widget.
		search: (c) => ({
			scope: backAccess(c, 'regular'),
			query: oneOf('cls', secondaryClasses(inv(c)))
		}),
		...widget(
			PlayerCardUsageView,
			(c) => {
				const classes = secondaryClasses(inv(c));
				return {
					...cardsOfBack(c, 'regular', secondaryClassCards(inv(c))),
					trackedProducts: pageProducts(c),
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
		)
	},
	splashUsage: widget(PlayerCardUsageView, (c) => ({
		cardStats: countStats(splashesOf(c)),
		trackedProducts: pageProducts(c),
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
	parallelPlayerCardUsage: backTiles(
		'parallel',
		(i) => usableCards(i, 'parallel'),
		null,
		() => ''
	),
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
