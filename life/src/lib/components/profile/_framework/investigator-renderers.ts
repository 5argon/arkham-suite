import { CardType, type Card, type CardClass, type CardCode } from '@5argon/arkham-kohaku';
import { canonCardCode, hasParallelBack } from '$lib/campaign/decks/card-identity';
import { countStats, utilizationItems } from '$lib/campaign/decks/card-views';
import {
	parallelBackCards,
	secondaryClassCards,
	secondaryClasses,
	splashableCards
} from '$lib/campaign/decks/deck-access';
import { careerOf, countedDecks, type CountedDecks } from '$lib/campaign/decks/deck-views';
import { hasTag, hasTrait, typeWithTrait } from '$lib/campaign/utils/card-filters';
import {
	PARALLEL_BACK_SPLASHES,
	PARALLEL_BACK_TRAITS
} from '$lib/campaign/profile/widgets/investigators';
import type { CardCount } from '$lib/profile/profile-types';
import { cardByCode } from '$lib/card-data';
import * as m from '$lib/paraglide/messages.js';
import CardRankListView from '../cards/CardRankListView.svelte';
import CardUtilizationView from '../cards/CardUtilizationView.svelte';
import PlayerCardUsageView from '../cards/PlayerCardUsageView.svelte';
import { cardUtilization, deckSource, decksRunning } from './shared-renderers';
import { widget, type RenderContext, type WidgetRenderer } from './widget-renderer';

const splashesOf = (c: RenderContext): CardCount[] =>
	careerOf(c.payload, c.investigator)?.splashes ?? [];

/** The decks behind a splash card's count, for the count to open. */
const decksSplashing =
	(c: RenderContext) =>
	(printing: CardCode): CountedDecks => {
		const code = canonCardCode(printing);
		const total = splashesOf(c).find((x) => x.code === code)?.decks;
		return countedDecks(deckSource(c), total ?? 0, (d) => !!d.splashes?.includes(code));
	};

const ranOnParallelBack = (c: RenderContext): CardCount[] =>
	careerOf(c.payload, c.investigator)?.parallelBackCards ?? [];

/** The decks with the parallel back behind a card's count, for the count to open. */
const decksOnParallelBack =
	(c: RenderContext) =>
	(printing: CardCode): CountedDecks => {
		const code = canonCardCode(printing);
		const total = ranOnParallelBack(c).find((x) => x.code === code)?.decks;
		return countedDecks(
			deckSource(c),
			total ?? 0,
			(d) => hasParallelBack(d.parallel) && d.cards.includes(code)
		);
	};

/** The owned cards meeting `predicate` that the parallel back lets in, lit by the decks with it. */
const parallelBackUtilization = (predicate: (card: Card) => boolean): WidgetRenderer =>
	widget(CardUtilizationView, (c) => {
		const usable = parallelBackCards(c.investigator ?? '');
		return {
			...utilizationItems(
				(card) => usable.has(card.code) && predicate(card),
				countStats(ranOnParallelBack(c)),
				c.payload.settings.ownedProducts,
				null
			),
			decksRunning: decksOnParallelBack(c)
		};
	});

/** The cards the parallel back's splash allowance lets in as tiles, filled by the decks with it; `cls`
 *  when they are of one class. */
const parallelBackSplash = (cls: CardClass | null): WidgetRenderer =>
	widget(PlayerCardUsageView, (c) => {
		const usable = parallelBackCards(c.investigator ?? '', { splash: true });
		return {
			cardStats: countStats(ranOnParallelBack(c).filter((x) => usable.has(x.code))),
			ownedProducts: c.payload.settings.ownedProducts,
			cls,
			usable,
			decksRunning: decksOnParallelBack(c)
		};
	});

/** The renderers of the investigators' own widgets, by widget id. */
export const INVESTIGATOR_RENDERERS: Record<string, WidgetRenderer> = {
	daisyTomes: cardUtilization(typeWithTrait(CardType.Asset, 'tome')),
	...Object.fromEntries(
		PARALLEL_BACK_SPLASHES.map(({ id, classes }) => [
			id,
			parallelBackSplash(classes.length === 1 ? classes[0] : null)
		])
	),
	...Object.fromEntries(
		PARALLEL_BACK_TRAITS.map(({ id, trait }) => [
			id,
			parallelBackUtilization(trait === 'seal' ? hasTag('se') : hasTrait(trait))
		])
	),
	secondaryClassUsage: widget(
		PlayerCardUsageView,
		(c) => {
			const investigator = c.investigator ?? '';
			const usable = secondaryClassCards(investigator);
			const classes = secondaryClasses(investigator);
			const ran = careerOf(c.payload, c.investigator)?.cards ?? [];
			return {
				cardStats: countStats(ran.filter((x) => usable.has(x.code))),
				ownedProducts: c.payload.settings.ownedProducts,
				cls: classes.length === 1 ? classes[0] : null,
				usable,
				decksRunning: decksRunning(c)
			};
		},
		(c) => {
			const name = cardByCode(c.investigator ?? '')?.name ?? '';
			const classes = secondaryClasses(c.investigator ?? '');
			return classes.length > 2
				? m.framework_label_secondary_class_usage_investigator({ name })
				: m.framework_title_class_usage_investigator({
						classes: classes.map((cls) => m.shared_class({ class: cls })).join(' / '),
						name
					});
		}
	),
	splashUsage: widget(PlayerCardUsageView, (c) => ({
		cardStats: countStats(splashesOf(c)),
		ownedProducts: c.payload.settings.ownedProducts,
		cls: null,
		usable: splashableCards(c.investigator ?? ''),
		decksRunning: decksSplashing(c)
	})),
	splashRanking: widget(CardRankListView, (c) => ({
		cards: splashesOf(c),
		title: c.def.label(),
		decksRunning: decksSplashing(c)
	}))
};
