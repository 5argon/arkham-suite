<!-- @component The Search for Kadath: the Dreamlands region searched and what happened at the temple. -->
<script lang="ts">
	import type { CampaignTdea } from '$lib/campaign/campaigns/tdea';
	import { tallyDetail } from '$lib/campaign/utils/difficulty';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		LitTileGrid,
		SectionLabel,
		StatNumbers,
		type LitTile
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: tdea, ctx }: CampaignWidgetProps<CampaignTdea> = $props();

	const s = $derived(tdea?.searchForKadath);
	const REGIONS: { id: string; label: () => string }[] = [
		{ id: 'oriab', label: m.campaign_tdea_search_oriab },
		{ id: 'minar', label: m.campaign_tdea_search_minar },
		{ id: 'forbidden_lands', label: m.campaign_tdea_search_forbidden },
		{ id: 'timeless_realm', label: m.campaign_tdea_search_timeless }
	];
	const regionTiles = $derived<LitTile[]>(
		REGIONS.map((r) => {
			const plays = s?.route[r.id];
			return {
				id: r.id,
				label: r.label(),
				count: plays?.total ?? 0,
				detail: tallyDetail(plays, m.campaign_tdea_search_region_never, (times) => times)
			};
		})
	);
	const searched = $derived(regionTiles.some((t) => t.count > 0));
	const temple = $derived([
		{
			heading: m.campaign_tdea_search_temple_heading(),
			stats: [
				{ tally: s?.captures.virgil, label: m.campaign_tdea_search_virgil() },
				{ tally: s?.captures.someoneEscaped, label: m.campaign_tdea_search_escaped() },
				{ tally: s?.captures.everyoneCaptured, label: m.campaign_tdea_search_all_captured() },
				{ tally: s?.forcedIntoTemple, label: m.campaign_tdea_search_forced() },
				{ tally: s?.brokeLawOfUlthar, label: m.campaign_tdea_search_ulthar() }
			]
		}
	]);
	const atTemple = $derived(temple[0].stats.some((st) => st.tally?.total));
</script>

<ScenarioInfo {ctx} empty={searched || atTemple ? null : m.campaign_tdea_search_empty()}>
	{#snippet stats()}
		{#if searched}
			<div>
				<SectionLabel variant="heading" align="center"
					>{m.campaign_tdea_search_route_heading()}</SectionLabel
				>
				<LitTileGrid tiles={regionTiles} layout="flex" showLabel={false} />
			</div>
		{/if}
		<StatNumbers rows={temple} />
	{/snippet}
</ScenarioInfo>
