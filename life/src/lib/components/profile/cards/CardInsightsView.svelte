<!-- @component How much of the owned player cards was ever put in a deck: overall, by class and by level. -->
<script lang="ts">
	import { sharePercent, type UsageShare, type cardInsights } from '$lib/campaign/decks/card-views';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import {
		BarList,
		SectionLabel,
		StatNumbers,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		insights,
		classFilter = null
	}: {
		insights: ReturnType<typeof cardInsights>;
		/** Set on a class page: the split by class is left out. */
		classFilter?: string | null;
	} = $props();

	const ctx = getProfileContext();
	const row = (id: string, label: string, s: UsageShare) => ({
		id,
		label,
		value: s.played,
		max: s.total,
		text: `${s.played}/${s.total}`,
		detail: m.cards_insights_share({ percent: sharePercent(s) }),
		share: s
	});
</script>

{#if insights.total}
	<div class="@container space-y-5">
		<StatNumbers
			rows={[
				[
					{
						value: `${sharePercent(insights)}%`,
						label: m.cards_insights_used(),
						share: insights
					},
					{ value: insights.played, label: m.cards_insights_played() },
					{ value: insights.total - insights.played, label: m.cards_insights_never_played() }
				]
			]}
		/>
		<div class="grid grid-cols-1 gap-x-8 gap-y-5 @xl:grid-cols-2">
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
			<div class={classFilter ? '@xl:col-span-2' : ''}>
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
{:else}
	<WidgetEmpty>{m.cards_none_owned()}</WidgetEmpty>
{/if}
