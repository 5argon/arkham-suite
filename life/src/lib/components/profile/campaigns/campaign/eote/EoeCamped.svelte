<!-- @component The camps reached in Ice and Death, in their ascent tiers, lit by how many plays. -->
<script lang="ts">
	import { EOE_CAMP_ROWS, type CampaignEoe } from '$lib/campaign/campaigns/eoe';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { LitTileGrid } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import { litTiles, timesDetail } from './eote-tiles';

	let { blob: eoe }: CampaignWidgetProps<CampaignEoe> = $props();

	const camped = timesDetail(m.campaign_eote_item_camped, m.campaign_eote_item_never_camped);
	const rows = $derived(EOE_CAMP_ROWS.map((row) => litTiles(row, eoe?.camped, camped)));
</script>

<LitTileGrid {rows} />
