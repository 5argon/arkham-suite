<!-- @component The four keys earned before Into the Maelstrom in a table, each with the scenario that records it and how many plays secured it; and the plays that held all four for its secret ending. -->
<script lang="ts">
	import { TIC_KEYS, type CampaignTic } from '$lib/campaign/campaigns/tic';
	import { logText, scenarioName } from '$lib/campaign/records/campaign-log-source';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		StatNumbers,
		TimesCount,
		WidgetEmpty,
		WidgetNote,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import ScenarioNameCell from '../ScenarioNameCell.svelte';

	let { blob: tic }: CampaignWidgetProps<CampaignTic> = $props();

	const rows = $derived(
		TIC_KEYS.map((key) => ({
			...key,
			label: logText('tic', `campaign_notes.${key.note}`),
			tally: tic?.keys.each[key.id]
		}))
	);
	const columns = [
		{ label: m.campaign_tic_keys_col_entry() },
		{ label: m.campaign_tic_keys_col_scenario() },
		{ label: m.campaign_tic_keys_col_secured(), align: 'right' as const }
	];
</script>

{#if rows.some((r) => r.tally?.total)}
	<div class="space-y-4">
		<WidgetTable {columns} {rows} key={(r) => r.id}>
			{#snippet row(r)}
				<td
					class="{widgetTableCell} {r.tally?.total
						? 'text-black dark:text-white'
						: 'text-primary-400'}">{r.label}</td
				>
				<ScenarioNameCell scenarioId={r.scenario} name={scenarioName('tic', r.scenario)} muted />
				<td class="{widgetTableCell} text-right tabular-nums">
					<TimesCount tally={r.tally} label={r.label} />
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
{:else}
	<WidgetEmpty>{m.campaign_tic_keys_empty()}</WidgetEmpty>
{/if}
