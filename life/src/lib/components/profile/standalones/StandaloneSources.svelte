<!-- @component How a standalone scenario was played: in Standalone Mode or as a side-story inside a campaign, both together, and the campaigns it was a side-story in as their circles with how many times (hovering names the campaign). -->
<script lang="ts">
	import { getCampaignLog } from '@5argon/arkham-campaign-data';
	import type { StandaloneArchiveStat } from '$lib/campaign/outcomes/standalone-archives';
	import CampaignBadge from '$lib/components/campaign/CampaignBadge.svelte';
	import { campaignCodeForFamily } from '$lib/components/campaign/campaign-identity';
	import {
		COUNT_ACCENT,
		HoverTip,
		HoverTipState,
		SectionLabel,
		StatNumbers,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { stat }: { stat: StandaloneArchiveStat | null } = $props();

	const tip = new HoverTipState();
	const hosts = $derived(
		(stat?.insertions ?? []).map((i) => ({
			family: i.family,
			code: campaignCodeForFamily(i.family),
			name: getCampaignLog(i.family)?.db.name ?? i.family,
			plays: i.plays
		}))
	);
</script>

{#if stat}
	<div class="space-y-4">
		<StatNumbers
			rows={[
				{
					keepEmpty: true,
					stats: [
						{ value: stat.archivePlays, label: m.standalones_sources_archive() },
						{ value: stat.insertedPlays, label: m.standalones_sources_inserted() },
						{ tally: stat.plays, label: m.standalones_sources_total() }
					]
				}
			]}
		/>
		{#if hosts.length}
			<div>
				<SectionLabel variant="heading" align="center"
					>{m.standalones_sources_campaigns_heading()}</SectionLabel
				>
				<div class="flex flex-wrap justify-center gap-3">
					{#each hosts as h (h.family)}
						<div
							role="img"
							aria-label="{h.name} ×{h.plays}"
							class="flex cursor-default flex-col items-center gap-0.5"
							onmouseenter={(e) => tip.showText(h.name, e)}
							onmouseleave={tip.hide}
						>
							<CampaignBadge campaignCode={h.code} size="md" />
							<span class="{COUNT_ACCENT} text-xs font-semibold tabular-nums">×{h.plays}</span>
						</div>
					{/each}
				</div>
			</div>
		{/if}
	</div>
{:else}
	<WidgetEmpty>{m.standalones_detail_unknown()}</WidgetEmpty>
{/if}
<HoverTip {tip} />
