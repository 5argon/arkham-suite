<!-- @component Randolph Carter's fate across The Dream-Quest and The Web of Dreams. -->
<script lang="ts">
	import type { CampaignTdea } from '$lib/campaign/campaigns/tdea';
	import type { CampaignTdeb } from '$lib/campaign/campaigns/tdeb';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		CardThumb,
		StatNumbers,
		ThumbStats,
		WidgetEmpty,
		type StatGroup
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import { RANDOLPH_CODES } from './tde-cards';

	let { blob }: CampaignWidgetProps<CampaignTdea | CampaignTdeb> = $props();

	const r = $derived(blob?.shared.randolph);
	const rows = $derived<StatGroup[]>([
		{
			heading: m.campaign_tde_randolph_quest(),
			stats: [
				{ tally: r?.savedByCarter, label: m.campaign_tde_randolph_saved() },
				{ tally: r?.eludedCapture, label: m.campaign_tde_randolph_eluded() },
				{ tally: r?.captured, label: m.campaign_tde_randolph_captured() },
				{ tally: r?.survivedVoyage, label: m.campaign_tde_randolph_survived_voyage() },
				{ tally: r?.diedVoyage, label: m.campaign_tde_randolph_died_voyage() }
			]
		},
		{
			heading: m.campaign_tde_randolph_web(),
			stats: [
				{ tally: r?.escapedAlone, label: m.campaign_tde_randolph_escaped_alone() },
				{ tally: r?.escapedWithInvestigators, label: m.campaign_tde_randolph_escaped_with() },
				{ tally: r?.survivedDescent, label: m.campaign_tde_randolph_survived_descent() },
				{ tally: r?.diedDescent, label: m.campaign_tde_randolph_died_descent() }
			]
		}
	]);
	const hasData = $derived(!!r && Object.values(r).some((t) => t.total > 0));
</script>

{#if hasData}
	<ThumbStats position="above">
		{#snippet thumb()}
			{#each RANDOLPH_CODES as code (code)}
				<CardThumb {code} size="h-14 w-14" objectTop />
			{/each}
		{/snippet}
		<StatNumbers {rows} />
	</ThumbStats>
{:else}
	<WidgetEmpty>{m.campaign_tde_randolph_empty()}</WidgetEmpty>
{/if}
