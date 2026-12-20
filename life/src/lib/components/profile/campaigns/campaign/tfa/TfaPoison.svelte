<!-- @component Poisoned as the subject's decks carried it: how often, each poisoning newest first, the scenarios they struck in, the campaigns never poisoned and those that ended poisoned, the plays where one investigator was poisoned the most times and carried it longest, and its achievement. -->
<script lang="ts">
	import type { CampaignTfa } from '$lib/campaign/campaigns/tfa';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { getCampaignLog } from '@5argon/arkham-campaign-data';
	import { scenarioName } from '$lib/campaign/records/campaign-log-source';
	import {
		CardThumb,
		SectionLabel,
		StatNumbers,
		ThumbStats,
		TimesCount,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import ScenarioNameCell from '../ScenarioNameCell.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import PlayDeckList from '../PlayDeckList.svelte';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import WidgetAchievements, { achievementsOf } from '../WidgetAchievements.svelte';
	import { TFA_POISONED_CODE } from './tfa-shared';

	let { blob: tfa, ctx }: CampaignWidgetProps<CampaignTfa> = $props();

	const p = $derived(tfa?.poison);
	/** The scenarios poisonings struck in, in campaign order. */
	const where = $derived(
		(getCampaignLog('tfa')?.db.scenarioMeta ?? [])
			.filter((s) => p?.poisonedIn[s.id]?.total)
			.map((s) => ({ id: s.id, name: scenarioName('tfa', s.id), tally: p!.poisonedIn[s.id] }))
	);
</script>

<div class="space-y-4">
	<ThumbStats>
		{#snippet thumb()}<CardThumb code={TFA_POISONED_CODE} tone="danger" objectTop />{/snippet}
		<StatNumbers
			rows={[
				{
					keepEmpty: true,
					stats: [
						{ value: p?.total ?? 0, label: m.campaign_tfa_poison_total() },
						{ tally: p?.neverPoisoned, label: m.campaign_tfa_poison_never() },
						{ tally: p?.finishedPoisoned, label: m.campaign_tfa_poison_finished() }
					]
				}
			]}
		/>
	</ThumbStats>
	{#if p?.poisonings.length}
		<PlayDeckList items={p.poisonings} title={m.campaign_tfa_poison_list_heading()} />
	{/if}
	{#if where.length}
		<div>
			<SectionLabel variant="heading" align="center"
				>{m.campaign_tfa_poison_where_heading()}</SectionLabel
			>
			<WidgetTable
				columns={[
					{ label: m.campaign_tfa_poison_col_scenario() },
					{ label: m.campaign_tfa_poison_col_times(), align: 'right' }
				]}
				rows={where}
				key={(r) => r.id}
			>
				{#snippet row(r)}
					<ScenarioNameCell scenarioId={r.id} name={r.name} />
					<td class="{widgetTableCell} text-right tabular-nums">
						<TimesCount
							tally={r.tally}
							label="{m.campaign_tfa_poison_where_heading()} · {r.name}"
						/>
					</td>
				{/snippet}
			</WidgetTable>
			{#if p?.poisonedInUnknown}
				<p class="text-primary-500 mt-1 text-right text-xs">
					{m.campaign_tfa_poison_where_unknown({ count: p.poisonedInUnknown })}
				</p>
			{/if}
		</div>
	{/if}
	<!-- Every tracked difficulty's 3 ranks, empty ones included, even before the first play. -->
	<RankedPlaysTable
		top={p?.mostTimes ?? []}
		heading={m.campaign_tfa_poison_most_heading()}
		scoreLabel={m.campaign_tfa_poison_col_times()}
		cardsLabel={m.campaign_tfa_poison_col_who()}
	/>
	<RankedPlaysTable
		top={p?.longestCarried ?? []}
		heading={m.campaign_tfa_poison_longest_heading()}
		scoreLabel={m.campaign_tfa_poison_col_versions()}
		cardsLabel={m.campaign_tfa_poison_col_who()}
	/>
	<WidgetAchievements achievements={achievementsOf(ctx, ['built_up_an_immunity'])} />
</div>
