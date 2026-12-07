<!-- @component Tracked Level 0 cards (every reprint): lifetime use, and how the decks that could take each one treated it. -->
<script lang="ts">
	import type { CardCode } from '@5argon/arkham-kohaku';
	import {
		eligibilityTargetsOf,
		type EligibilityCardId,
		type EligibilityTarget,
		type InsightRow
	} from '$lib/campaign/utils/card-filters';
	import {
		countedDecks,
		type CountedDecks,
		type CountSource
	} from '$lib/campaign/decks/deck-views';
	import type { CardStat, DeckCheck, EligibilityInsight } from '$lib/profile/profile-types';
	import * as m from '$lib/paraglide/messages.js';
	import { WidgetNote } from '$lib/components/profile/_primitives';
	import CardSpotlightView from './CardSpotlightView.svelte';

	let {
		ids,
		usedOnly = false,
		cardStats,
		eligibilityInsights,
		source,
		decksRunning
	}: {
		/** The tracked cards to show, in order. */
		ids: EligibilityCardId[];
		/** Only the "used" rows, for a set of cards where each one's users are the point. */
		usedOnly?: boolean;
		cardStats: Record<CardCode, CardStat>;
		eligibilityInsights: Record<string, EligibilityInsight>;
		/** Where the rows find their decks. */
		source: CountSource;
		/** The decks behind a card's count. */
		decksRunning: (code: CardCode) => CountedDecks;
	} = $props();

	const NONE: EligibilityInsight = {
		canUse: 0,
		used: 0,
		usedInvestigators: [],
		notUsed: 0,
		notUsedOf: 0,
		notUsedInvestigators: [],
		removed: 0,
		removedInvestigators: [],
		neverRemovedInvestigators: []
	};

	const tracked = $derived(eligibilityTargetsOf(ids));
	/** The willpower the cards shown ask of an investigator, when they share one. */
	const minWillpower = $derived(tracked[0]?.minWillpower ?? 0);

	// Used / not using split the eligible decks, the second narrowed to the strong investigators of a
	// check that asks for it; removed / never removed split the decks that used
	// it, where removed means it left the final version without an upgrade. Not every deck can take
	// these class cards, so each row prints its denominator.
	const rows = $derived.by((): InsightRow[] => {
		const lens = (
			label: (target: EligibilityTarget) => string,
			checks: DeckCheck[],
			pick: (e: EligibilityInsight) => Pick<InsightRow, 'count' | 'total' | 'investigators'>
		) =>
			tracked.map((t): InsightRow => {
				const figures = pick(eligibilityInsights[t.id] ?? NONE);
				return {
					label: label(t),
					showTotal: true,
					...figures,
					decks: () =>
						countedDecks(source, figures.count, (d) => {
							const check = d.checks?.[t.id];
							return !!check && checks.includes(check);
						})
				};
			});
		const used = lens(
			({ name }) => m.cards_insight_used({ name }),
			['kept', 'removed'],
			(e) => ({ count: e.used, total: e.canUse, investigators: e.usedInvestigators })
		);
		if (usedOnly) return used;
		return [
			...used,
			...lens(
				({ name, notUsingMin: need }) =>
					need
						? m.cards_skill_not_using_min({
								name,
								count: need.min,
								skill: m.investigators_stat({ stat: need.skill })
							})
						: m.cards_skill_not_using({ name }),
				['notUsed'],
				(e) => ({ count: e.notUsed, total: e.notUsedOf, investigators: e.notUsedInvestigators })
			),
			...lens(
				({ name }) => m.cards_skill_removed({ name }),
				['removed'],
				(e) => ({ count: e.removed, total: e.used, investigators: e.removedInvestigators })
			),
			...lens(
				({ name }) => m.cards_skill_never_removed({ name }),
				['kept'],
				(e) => ({
					count: e.used - e.removed,
					total: e.used,
					investigators: e.neverRemovedInvestigators
				})
			)
		];
	});
</script>

<CardSpotlightView
	spotlights={tracked.flatMap((t) => t.spotlights)}
	{cardStats}
	{rows}
	{decksRunning}
>
	{#if minWillpower}
		<WidgetNote>{m.cards_eligibility_min_willpower({ count: minWillpower })}</WidgetNote>
	{/if}
</CardSpotlightView>
