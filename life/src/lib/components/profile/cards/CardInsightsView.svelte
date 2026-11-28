<!-- @component How much of the owned player cards was ever put in a deck: overall, by class and by level. -->
<script lang="ts">
	import type { CardCode, Product } from '@5argon/arkham-kohaku';
	import { cardInsights, type UsageShare } from '$lib/campaign/utils/card-filters';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import { BarList, SectionLabel, StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		cardUsage,
		ownedProducts,
		classFilter = null
	}: {
		cardUsage: Record<CardCode, number>;
		ownedProducts: Product[] | null;
		classFilter?: string | null;
	} = $props();

	const ctx = getProfileContext();
	const insights = $derived(cardInsights(cardUsage, ownedProducts, classFilter));
	const percent = (s: UsageShare) => (s.total ? Math.round((s.played / s.total) * 100) : 0);
	const row = (id: string, label: string, s: UsageShare) => ({
		id,
		label,
		value: s.played,
		max: s.total,
		text: `${s.played}/${s.total}`,
		detail: m.cards_insights_share({ percent: percent(s) })
	});
</script>

{#if insights.total}
	<div class="space-y-5">
		<StatNumbers
			rows={[
				[
					{ value: `${percent(insights)}%`, label: m.cards_insights_used() },
					{ value: insights.played, label: m.cards_insights_played() },
					{ value: insights.total - insights.played, label: m.cards_insights_never_played() }
				]
			]}
		/>
		<div class="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
			{#if !classFilter}
				<div>
					<SectionLabel variant="heading">{m.cards_insights_by_class()}</SectionLabel>
					<BarList
						rows={insights.byClass.map((s) => ({
							...row(s.cls, m.shared_class({ class: s.cls }), s),
							tone: s.cls,
							href: `${ctx.base}/cards/${s.cls}`
						}))}
					/>
				</div>
			{/if}
			<div class={classFilter ? 'sm:col-span-2' : ''}>
				<SectionLabel variant="heading">{m.cards_insights_by_level()}</SectionLabel>
				<BarList
					rows={insights.byLevel.map((s) => ({
						...row(String(s.level), m.cards_insights_level({ lv: s.level }), s),
						tone: classFilter
					}))}
				/>
			</div>
		</div>
	</div>
{/if}
