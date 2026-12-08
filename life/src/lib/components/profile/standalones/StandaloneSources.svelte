<!-- @component How a standalone scenario was played: as its own archive or as a side story inside a campaign, both together, and which campaigns it was played inside most. -->
<script lang="ts">
	import { getCampaignLog } from '@5argon/arkham-campaign-data';
	import { ProductIcon } from '@5argon/arkham-icon';
	import type { StandaloneArchiveStat } from '$lib/campaign/outcomes/standalone-archives';
	import {
		campaignCodeForFamily,
		campaignProduct
	} from '$lib/components/campaign/campaign-identity';
	import {
		BarList,
		SectionLabel,
		StatNumbers,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { stat }: { stat: StandaloneArchiveStat | null } = $props();

	const insertions = $derived(stat?.insertions ?? []);
	const rows = $derived(
		insertions.map((i) => ({
			id: i.family,
			label: getCampaignLog(i.family)?.db.name ?? i.family,
			value: i.plays,
			text: `×${i.plays}`
		}))
	);
	const productOf = (family: string) => campaignProduct(campaignCodeForFamily(family));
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
		{#if rows.length}
			<div>
				<SectionLabel variant="heading" align="center"
					>{m.standalones_sources_campaigns_heading()}</SectionLabel
				>
				<div class="mx-auto max-w-sm">
					<BarList {rows}>
						{#snippet icon(r)}
							{@const product = productOf(r.id)}
							{#if product}
								<span class="text-primary-600 dark:text-primary-300"><ProductIcon {product} /></span
								>
							{/if}
						{/snippet}
					</BarList>
				</div>
			</div>
		{/if}
	</div>
{:else}
	<WidgetEmpty>{m.standalones_detail_unknown()}</WidgetEmpty>
{/if}
