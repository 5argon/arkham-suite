<!-- @component The Vale's cast: each villager's best relationship level (opening the campaign log that reached it) and how often they danced, stood by the investigators, sacrificed themselves and were saved; and the relationship achievements. -->
<script lang="ts">
	import { FHV_VILLAGERS, fhvVillagerName, type CampaignFhv } from '$lib/campaign/campaigns/fhv';
	import { portraitUrl } from '$lib/campaign/records/campaign-log-source';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		CardThumb,
		COUNT_ACCENT,
		Highscore,
		StatNumbers,
		TimesCount,
		WidgetEmpty,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import WidgetAchievements, { achievementsOf } from '../WidgetAchievements.svelte';

	let { blob: fhv, ctx }: CampaignWidgetProps<CampaignFhv> = $props();

	const RELATIONSHIP_ACHIEVEMENTS = [
		'life_of_the_party',
		'best_friends_forever',
		'know_your_place',
		'heart_of_steel',
		'holding_out_for_a_himbo'
	];

	const rows = $derived(
		fhv
			? FHV_VILLAGERS.map((v) => {
					const t = fhv.villagers[v.id];
					const score = t.maxScore ?? 0;
					return {
						id: v.id,
						max: v.max,
						score,
						t,
						engaged:
							score > 0 || [t.danced, t.stood, t.sacrificed, t.saved].some((x) => x.total > 0)
					};
				})
			: []
	);
	const summary = $derived(fhv?.valeSummary);

	const columns = [
		{ label: m.campaign_fhv_vale_col_resident() },
		{ label: m.campaign_fhv_vale_col_rel(), align: 'right' as const },
		{ label: m.campaign_fhv_vale_col_danced(), align: 'right' as const },
		{ label: m.campaign_fhv_vale_col_stood(), align: 'right' as const },
		{ label: m.campaign_fhv_vale_col_sacrificed(), align: 'right' as const },
		{ label: m.campaign_fhv_vale_col_saved(), align: 'right' as const }
	];
</script>

{#if rows.some((r) => r.engaged)}
	<div class="space-y-4">
		<WidgetTable {columns} {rows} key={(r) => r.id}>
			{#snippet row(r)}
				<td class={widgetTableCell}>
					<span class="flex items-center gap-2">
						<CardThumb
							src={portraitUrl('fhv', r.id)}
							alt={fhvVillagerName(r.id)}
							size="h-10 w-8"
							objectTop
							dim={!r.engaged}
						/>
						<span
							class="font-medium whitespace-nowrap {r.engaged
								? 'text-black dark:text-white'
								: 'text-primary-400'}">{fhvVillagerName(r.id)}</span
						>
					</span>
				</td>
				<td class="{widgetTableCell} text-right whitespace-nowrap tabular-nums">
					<Highscore
						campaignId={r.t.maxCampaignId}
						label={columns[1].label}
						class="font-semibold {r.score >= r.max ? COUNT_ACCENT : 'text-black dark:text-white'}"
						>{r.score}</Highscore
					><span class="text-primary-400 text-xs">{` / ${r.max}`}</span>
				</td>
				{#each [r.t.danced, r.t.stood, r.t.sacrificed, r.t.saved] as t, i (i)}
					<td class="{widgetTableCell} text-right tabular-nums">
						<TimesCount tally={t} label="{fhvVillagerName(r.id)} · {columns[i + 2].label}" />
					</td>
				{/each}
			{/snippet}
		</WidgetTable>
		<StatNumbers
			rows={[
				[
					{ value: summary?.befriended, label: m.campaign_fhv_vale_befriended() },
					{ value: summary?.maxed, label: m.campaign_fhv_vale_maxed() },
					{ value: summary?.stood, label: m.campaign_fhv_vale_stood_total() },
					{ value: summary?.sacrificed, label: m.campaign_fhv_vale_sacrificed_total() },
					{ value: summary?.saved, label: m.campaign_fhv_vale_saved_total() }
				]
			]}
		/>
		<WidgetAchievements achievements={achievementsOf(ctx, RELATIONSHIP_ACHIEVEMENTS)} />
	</div>
{:else}
	<WidgetEmpty>{m.campaign_fhv_vale_empty()}</WidgetEmpty>
{/if}
