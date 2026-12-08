<!-- @component How much experience the decks brought to a standalone scenario, and the leanest tier that won (unless the profile hides scenario outcomes). -->
<script lang="ts">
	import type { StandaloneArchiveStat } from '$lib/campaign/outcomes/standalone-archives';
	import { XP_TIERS } from '$lib/campaign/utils/deck-experience';
	import {
		COUNT_ACCENT,
		TimesCount,
		WidgetEmpty,
		WidgetTable,
		widgetTableCell,
		type WidgetTableColumn
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import { profileOutcomes } from '$lib/components/profile/_framework/profile-outcomes';

	let { stat }: { stat: StandaloneArchiveStat | null } = $props();

	const outcomes = profileOutcomes();

	const rows = $derived(
		stat
			? XP_TIERS.map((t) => ({
					tier: t.tier,
					label: t.label,
					plays: stat.xpTierPlays[t.tier] ?? 0
				})).filter((r) => r.plays > 0)
			: []
	);
	const columns: WidgetTableColumn[] = [
		{ label: m.standalones_xp_tier_col() },
		{ label: m.standalones_plays_col(), align: 'right' }
	];
</script>

{#if rows.length}
	<WidgetTable {columns} {rows} key={(r) => r.tier}>
		{#snippet row(r)}
			<td class="{widgetTableCell} text-black dark:text-white">
				{r.label}
				{#if outcomes.campaign && stat?.bestWinTier === r.tier}
					<span class="{COUNT_ACCENT} text-xs">· {m.standalones_best_win()}</span>
				{/if}
			</td>
			<td class="{widgetTableCell} text-right tabular-nums"><TimesCount value={r.plays} /></td>
		{/snippet}
	</WidgetTable>
{:else}
	<WidgetEmpty>{m.standalones_no_decks()}</WidgetEmpty>
{/if}
