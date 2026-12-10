<!-- @component Devil Reef: the plays that recovered all three of its memories, the Terror's fate, the rising tide, the equipment brought to the lighthouse, and the achievement for wearing all three. -->
<script lang="ts">
	import { TIC_EQUIPMENT, type CampaignTic } from '$lib/campaign/campaigns/tic';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { LitTileGrid, SectionLabel, StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import ScenarioInfo from '../ScenarioInfo.svelte';
	import { allMemoriesGroup, tallyTile } from './tic-tiles';

	let { blob: tic, ctx }: CampaignWidgetProps<CampaignTic> = $props();

	const d = $derived(tic?.devilReef);
	const tiles = $derived(
		TIC_EQUIPMENT.map((eq) =>
			tallyTile(
				{ id: eq.id, code: eq.code },
				tic?.equipment.each[eq.id],
				m.campaign_tic_equip_not_secured,
				(times) => m.campaign_tic_equip_secured({ times })
			)
		)
	);
	const secured = $derived(tiles.some((t) => t.count > 0));
</script>

<ScenarioInfo {ctx} achievements={['full_build']}>
	{#snippet stats()}
		<StatNumbers
			empty={secured ? undefined : m.campaign_tic_dr_empty()}
			rows={[
				allMemoriesGroup(tic, ctx),
				[
					{ tally: d?.terrorDead, label: m.campaign_tic_dr_terror_dead() },
					{ tally: d?.terrorAlive, label: m.campaign_tic_dr_terror_alive() },
					{ tally: d?.tideGrown, label: m.campaign_tic_dr_tide() }
				]
			]}
		/>
	{/snippet}

	{#if secured}
		<div>
			<SectionLabel variant="heading" align="center">{m.campaign_tic_equip_heading()}</SectionLabel>
			<LitTileGrid {tiles} layout="flex" objectTop />
		</div>
		<StatNumbers
			rows={[[{ tally: tic?.equipment.all, label: m.campaign_tic_equip_full_build_label() }]]}
		/>
	{/if}
</ScenarioInfo>
