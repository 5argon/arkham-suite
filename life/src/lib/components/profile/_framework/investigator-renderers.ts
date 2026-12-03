import { CardType, type Card, type CardClass, type CardCode } from '@5argon/arkham-kohaku';
import { canonCardCode } from '$lib/campaign/decks/card-identity';
import { countStats, utilizationItems } from '$lib/campaign/decks/card-views';
import {
	secondaryClassCards,
	secondaryClasses,
	splashableCards,
	usableCards,
	type CardBack
} from '$lib/campaign/decks/deck-access';
import { careerOf, countedDecks, type CountedDecks } from '$lib/campaign/decks/deck-views';
import { hasTag, hasTrait, typeWithTrait } from '$lib/campaign/utils/card-filters';
import {
	PARALLEL_BACK_SPLASHES,
	PARALLEL_BACK_TRAITS
} from '$lib/campaign/profile/widgets/investigators';
import type { CardCount } from '$lib/profile/profile-types';
import * as m from '$lib/paraglide/messages.js';
import CardRankListView from '../cards/CardRankListView.svelte';
import CardUtilizationView from '../cards/CardUtilizationView.svelte';
import PlayerCardUsageView from '../cards/PlayerCardUsageView.svelte';
import { decksOnBack, deckSource, onBack, ranOnBack } from './deck-source';
import { decksLabel } from './investigator-title';
import { cardUtilization, cardsOfBack } from './shared-renderers';
import { widget, type RenderContext, type WidgetRenderer } from './widget-renderer';

/** The page's investigator. */
const inv = (c: RenderContext): CardCode => c.investigator ?? '';

const splashesOf = (c: RenderContext): CardCount[] =>
	careerOf(c.payload, c.investigator)?.splashes ?? [];

/** The decks with the regular back behind a splash card's count, for the count to open. */
const decksSplashing =
	(c: RenderContext) =>
	(printing: CardCode): CountedDecks => {
		const code = canonCardCode(printing);
		const total = splashesOf(c).find((x) => x.code === code)?.decks;
		return countedDecks(
			deckSource(c),
			total ?? 0,
			(d) => onBack('regular')(d) && !!d.splashes?.includes(code)
		);
	};

/** The cards of a back as tiles, filled by the decks with it; `cls` when they are of one class. */
const backTiles = (
	back: CardBack,
	cards: (investigator: CardCode) => ReadonlySet<CardCode>,
	options: { only?: boolean; cls?: CardClass | null } = {}
): WidgetRenderer =>
	widget(PlayerCardUsageView, (c) => ({
		...cardsOfBack(c, back, cards(inv(c)), options),
		ownedProducts: c.payload.settings.ownedProducts,
		cls: options.cls ?? null
	}));

/** The owned cards meeting `predicate` that the parallel back lets in, lit by the decks with it. */
const parallelBackUtilization = (predicate: (card: Card) => boolean): WidgetRenderer =>
	widget(CardUtilizationView, (c) => {
		const usable = usableCards(inv(c), 'parallel');
		return {
			...utilizationItems(
				(card) => usable.has(card.code) && predicate(card),
				countStats(ranOnBack(c, 'parallel')),
				c.payload.settings.ownedProducts,
				null
			),
			decksRunning: decksOnBack(c, 'parallel')
		};
	});

/** The renderers of the investigators' own widgets, by widget id. */
export const INVESTIGATOR_RENDERERS: Record<string, WidgetRenderer> = {
	daisyTomes: cardUtilization(typeWithTrait(CardType.Asset, 'tome')),
	secondaryClassUsage: widget(
		PlayerCardUsageView,
		(c) => {
			const classes = secondaryClasses(inv(c));
			return {
				...cardsOfBack(c, 'regular', secondaryClassCards(inv(c)), { only: true }),
				ownedProducts: c.payload.settings.ownedProducts,
				cls: classes.length === 1 ? classes[0] : null
			};
		},
		(c) => {
			const decks = decksLabel(inv(c), c.def.back);
			const classes = secondaryClasses(inv(c));
			return classes.length > 2
				? m.framework_label_secondary_class_usage_investigator({ decks })
				: m.framework_title_class_usage_investigator({
						classes: classes.map((cls) => m.shared_class({ class: cls })).join(' / '),
						decks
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
	parallelPlayerCardUsage: backTiles('parallel', (i) => usableCards(i, 'parallel')),
	...Object.fromEntries(
		PARALLEL_BACK_SPLASHES.map(({ id, classes }) => [
			id,
			backTiles('parallel', (i) => splashableCards(i, 'parallel'), {
				only: true,
				cls: classes.length === 1 ? classes[0] : null
			})
		])
	),
	...Object.fromEntries(
		PARALLEL_BACK_TRAITS.map(({ id, trait }) => [
			id,
			parallelBackUtilization(trait === 'seal' ? hasTag('se') : hasTrait(trait))
		])
	)
};
