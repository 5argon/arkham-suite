<!-- @component Into the Maelstrom: the ending each play reached, from the best (Agent Harper's act in the victory display after the alignment was shattered) to the flooded Earth, the achievements for winning the campaign, and the four keys its setup places from the Campaign Log. -->
<script lang="ts">
	import { TIC_KEYS, type CampaignTic } from '$lib/campaign/campaigns/tic';
	import { logText, scenarioName } from '$lib/campaign/records/campaign-log-source';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		SectionLabel,
		StatNumbers,
		TimesCount,
		WidgetNote,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import EndingsGrid from '../EndingsGrid.svelte';
	import { labelledEndings } from '../endings';
	import ScenarioInfo from '../ScenarioInfo.svelte';
	import ScenarioNameCell from '../ScenarioNameCell.svelte';

	let { blob: tic, ctx }: CampaignWidgetProps<CampaignTic> = $props();

	const endings = $derived(labelledEndings(tic?.finale.endings, ctx.family));
	const reached = $derived(endings.some((e) => e.tally.total > 0));

	const KEY_NAMES: Record<string, () => string> = {
		blue: m.campaign_tic_key_blue,
		red: m.campaign_tic_key_red,
		green: m.campaign_tic_key_green,
		yellow: m.campaign_tic_key_yellow
	};
	const keys = $derived(
		TIC_KEYS.map((key) => ({
			...key,
			name: KEY_NAMES[key.id](),
			entry: logText('tic', `campaign_notes.${key.note}`),
			tally: tic?.keys.each[key.id]
		}))
	);
	const anyKey = $derived(keys.some((k) => k.tally?.total));
	const columns = [
		{ label: m.campaign_tic_keys_col_key() },
		{ label: m.campaign_tic_keys_col_entry() },
		{ label: m.campaign_tic_keys_col_scenario() },
		{ label: m.campaign_tic_keys_col_secured(), align: 'right' as const }
	];
</script>

<ScenarioInfo
	{ctx}
	achievements={['bigger_fish', 'expertise']}
	empty={reached || anyKey ? null : m.campaign_tic_itm_empty()}
>
	{#snippet stats()}
		{#if reached}
			<EndingsGrid {endings} campaignCode={ctx.family} heading={m.campaign_endings_heading()} />
		{/if}
	{/snippet}
	{#if anyKey}
		<div class="space-y-4">
			<SectionLabel variant="heading" align="center">{m.campaign_tic_keys_heading()}</SectionLabel>
			<WidgetTable {columns} rows={keys} key={(k) => k.id}>
				{#snippet row(k)}
					<td class="{widgetTableCell} text-black dark:text-white">{k.name}</td>
					<td
						class="{widgetTableCell} {k.tally?.total
							? 'text-black dark:text-white'
							: 'text-primary-400'}">{k.entry}</td
					>
					<ScenarioNameCell scenarioId={k.scenario} name={scenarioName('tic', k.scenario)} muted />
					<td class="{widgetTableCell} text-right tabular-nums">
						<TimesCount tally={k.tally} label={k.entry} />
					</td>
				{/snippet}
			</WidgetTable>
			{#if tic?.keys.all.total}
				<StatNumbers
					rows={[[{ tally: tic.keys.all, label: m.campaign_tic_keys_reachable_label() }]]}
				/>
			{:else}
				<WidgetNote>{m.campaign_tic_keys_unreachable()}</WidgetNote>
			{/if}
		</div>
	{/if}
</ScenarioInfo>
