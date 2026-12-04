<!-- @component The Essex County Express: the Necronomicon stolen and rescued scholars taken again. -->
<script lang="ts">
	import { DWL_PERSONS, type CampaignDwl } from '$lib/campaign/campaigns/dwl';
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

	import { dwlPersonName } from './dwl-labels';

	let { blob: dwl, ctx }: CampaignWidgetProps<CampaignDwl> = $props();

	const stolen = $derived(dwl?.necronomicon.stolen);
	const tiles = $derived<LitTile[]>(
		DWL_PERSONS.map(({ id, code }) => {
			const again = dwl?.persons[id]?.snatchedAgain;
			return {
				id,
				code,
				label: dwlPersonName(id),
				count: again?.total ?? 0,
				detail: tallyDetail(again, m.campaign_dwl_essex_safe, (times) =>
					m.campaign_dwl_persons_snatched({ times })
				)
			};
		})
	);
	const snatched = $derived(tiles.some((t) => t.count > 0));
</script>

<ScenarioInfo {ctx} empty={stolen?.total || snatched ? null : m.campaign_dwl_essex_empty()}>
	{#snippet stats()}
		<StatNumbers rows={[[{ tally: stolen, label: m.campaign_dwl_necronomicon_stolen() }]]} />
		{#if snatched}
			<div>
				<SectionLabel variant="heading" align="center"
					>{m.campaign_dwl_essex_snatched_heading()}</SectionLabel
				>
				<LitTileGrid {tiles} colsClass="grid-cols-3" />
			</div>
		{/if}
	{/snippet}
</ScenarioInfo>
