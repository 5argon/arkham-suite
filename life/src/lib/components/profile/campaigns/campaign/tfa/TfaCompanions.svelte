<!-- @component Ichtaca and Alejandro through the campaign: trust earned, a bond forged or wariness for Ichtaca, rescue or loss for Alejandro. -->
<script lang="ts">
	import type { CampaignTfa } from '$lib/campaign/campaigns/tfa';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		CardThumb,
		StatNumbers,
		ThumbStats,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import { TFA_CARD } from './tfa-shared';

	let { blob: tfa }: CampaignWidgetProps<CampaignTfa> = $props();

	const ich = $derived(tfa?.ichtaca);
	const alj = $derived(tfa?.alejandro);
</script>

{#if (ich?.recorded ?? 0) + (alj?.recorded ?? 0) > 0}
	<div class="@container">
		<div class="grid grid-cols-1 gap-4 @sm:grid-cols-2">
			<ThumbStats position="above">
				{#snippet thumb()}<CardThumb code={TFA_CARD.ichtaca.code} objectTop />{/snippet}
				<StatNumbers
					rows={[
						{
							keepEmpty: true,
							stats: [
								{ tally: ich?.trust, label: m.campaign_tfa_companion_trust() },
								{ tally: ich?.bond, label: m.campaign_tfa_companion_bond() }
							]
						},
						[
							{ tally: ich?.wary, label: m.campaign_tfa_companion_wary() },
							{ tally: ich?.inTheDark, label: m.campaign_tfa_companion_in_the_dark() }
						]
					]}
				/>
			</ThumbStats>
			<ThumbStats position="above">
				{#snippet thumb()}<CardThumb code={TFA_CARD.alejandro.code} objectTop />{/snippet}
				<StatNumbers
					rows={[
						{
							keepEmpty: true,
							stats: [
								{ tally: alj?.trust, label: m.campaign_tfa_companion_trust() },
								{ tally: alj?.rescued, label: m.campaign_tfa_companion_rescued() }
							]
						},
						[{ tally: alj?.missing, label: m.campaign_tfa_companion_missing() }]
					]}
				/>
			</ThumbStats>
		</div>
	</div>
{:else}
	<WidgetEmpty>{m.campaign_tfa_companions_empty()}</WidgetEmpty>
{/if}
