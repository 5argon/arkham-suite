<!-- @component Every play of a standalone scenario, newest first: when, at which difficulty, inside which campaign if any, how it ended and who played. -->
<script lang="ts">
	import { getCampaignLog } from '@5argon/arkham-campaign-data';
	import type { StandaloneArchiveStat } from '$lib/campaign/outcomes/standalone-archives';
	import { difficultyLabel } from '$lib/campaign/utils/difficulty';
	import {
		FinishDate,
		InvestigatorPortrait,
		OutcomeFace,
		WidgetEmpty,
		WidgetTable,
		widgetTableCell,
		type WidgetTableColumn
	} from '$lib/components/profile/_primitives';
	import { profileDates } from '$lib/components/profile/_framework/profile-dates';
	import ResolutionChips from '$lib/components/profile/campaigns/campaign/ResolutionChips.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import { profileOutcomes } from '$lib/components/profile/_framework/profile-outcomes';
	import { outcomeLabel } from '$lib/campaign/outcomes/outcome-label';

	let { stat }: { stat: StandaloneArchiveStat | null } = $props();

	const dates = profileDates();
	const outcomes = profileOutcomes();
	const campaignName = (family: string) => getCampaignLog(family)?.db.name ?? family;

	const history = $derived(stat?.history ?? []);
	const showTeam = $derived(history.some((h) => h.investigators.length > 0));
	const columns = $derived<WidgetTableColumn[]>([
		{ label: dates.shown ? m.standalones_col_date() : m.investigators_col_difficulty() },
		{ label: m.shared_outcome() },
		...(showTeam ? [{ label: m.standalones_col_team() }] : [])
	]);
</script>

{#if history.length}
	<WidgetTable {columns} rows={history} compact>
		{#snippet row(h)}
			<td class={widgetTableCell}>
				<div class="flex flex-col">
					<FinishDate ms={h.date} />
					<span class="text-primary-500 text-xs">{difficultyLabel(h.difficulty)}</span>
					{#if h.hostFamily}
						<span class="text-primary-400 text-xs"
							>{m.standalones_plays_inside({ campaign: campaignName(h.hostFamily) })}</span
						>
					{/if}
				</div>
			</td>
			<td class={widgetTableCell}>
				<div class="flex items-center gap-2">
					{#if h.verdict && outcomes.campaign}
						<OutcomeFace
							kind={h.verdict === 'won' ? 'win' : 'loss'}
							label={outcomeLabel(h.verdict === 'won' ? 'win' : 'loss')}
						/>
					{/if}
					{#if h.resolution}
						<ResolutionChips ids={[h.resolution]} visited={new Set([h.resolution])} />
					{:else if !h.verdict || !outcomes.campaign}
						<span class="text-primary-400 text-xs">{m.shared_outcome_none()}</span>
					{/if}
				</div>
			</td>
			{#if showTeam}
				<td class={widgetTableCell}>
					<div class="flex flex-wrap gap-1">
						{#each h.investigators as code, i (`${code}-${i}`)}
							<InvestigatorPortrait {code} size="h-8 w-8" />
						{/each}
					</div>
				</td>
			{/if}
		{/snippet}
	</WidgetTable>
{:else}
	<WidgetEmpty>{m.standalones_plays_empty()}</WidgetEmpty>
{/if}
