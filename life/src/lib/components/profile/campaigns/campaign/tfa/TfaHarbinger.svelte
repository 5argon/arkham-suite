<!-- @component The Harbinger of Valusia: the most damage dealt at each appearance, the plays that left it with the most damage per difficulty, and its achievement. -->
<script lang="ts">
	import type { CampaignTfa } from '$lib/campaign/campaigns/tfa';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { CardThumb, StatNumbers, ThumbStats } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import WidgetAchievements, { achievementsOf } from '../WidgetAchievements.svelte';
	import { TFA_CARD } from './tfa-shared';

	let { blob: tfa, ctx }: CampaignWidgetProps<CampaignTfa> = $props();

	const h = $derived(tfa?.harbinger);
	/** The damage per appearance is Extra; without any, the card stands alone and is left out. */
	const appearances = $derived(!ctx.logOnly && (h?.eztli.max ?? h?.hote2.max) != null);
</script>

<div class="space-y-4">
	{#if appearances}
		<ThumbStats>
			{#snippet thumb()}<CardThumb {...TFA_CARD.harbinger} />{/snippet}
			<StatNumbers
				rows={[
					{
						heading: m.campaign_tfa_harbinger_damage_heading(),
						stats: [
							{ value: h?.eztli.max, label: m.campaign_tfa_harbinger_eztli() },
							{ value: h?.hote2.max, label: m.campaign_tfa_harbinger_hote() }
						]
					}
				]}
			/>
		</ThumbStats>
	{/if}
	<!-- Every tracked difficulty's 3 ranks, empty ones included, even before the first play. -->
	<RankedPlaysTable
		top={h?.mostDamage ?? []}
		heading={m.campaign_tfa_harbinger_final()}
		scoreLabel={m.campaign_tfa_harbinger_col_damage()}
	/>
	<WidgetAchievements achievements={achievementsOf(ctx, ['we_have_an_understanding'])} />
</div>
