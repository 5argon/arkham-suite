<!-- @component The nine expedition members as portraits, each lit by how often one fate befell them. -->
<script lang="ts">
	import { eoeTeam, type CampaignEoe } from '$lib/campaign/campaigns/eoe';
	import { tallyDetail } from '$lib/campaign/utils/difficulty';
	import type { Tally } from '$lib/campaign/utils/tally';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { LitTileGrid } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import { litTiles, teamLabel, timesDetail } from './eote-tiles';

	type Metric = 'killed' | 'demons' | 'survived' | 'rescued';
	let { blob: eoe, metric }: CampaignWidgetProps<CampaignEoe> & { metric: Metric } = $props();

	/** A hover worded by its own plural message rather than "N times". */
	const counted =
		(some: (inputs: { count: number }) => string, none: () => string) => (plays?: Tally) =>
			tallyDetail(plays, none, () => some({ count: plays?.total ?? 0 }));
	const detail: Record<Metric, (plays: Tally | undefined) => string> = {
		killed: counted(m.campaign_eote_roster_killed, m.campaign_eote_roster_killed_none),
		demons: timesDetail(m.campaign_eote_roster_demons, m.campaign_eote_roster_demons_none),
		survived: counted(m.campaign_eote_roster_survived, m.campaign_eote_roster_survived_none),
		rescued: timesDetail(m.campaign_eote_roster_rescued, m.campaign_eote_roster_rescued_none)
	};

	const tiles = $derived(litTiles(eoeTeam(), eoe?.[metric], detail[metric], teamLabel));
</script>

<LitTileGrid {tiles} colsClass="grid-cols-3 @3xl:grid-cols-9" />
