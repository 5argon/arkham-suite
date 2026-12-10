<!-- @component The Hemlock Curse: the subject's investigators who finished their meal and took it, newest first, and the plays it struck. -->
<script lang="ts">
	import type { CampaignFhv } from '$lib/campaign/campaigns/fhv';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		CardThumb,
		StatNumbers,
		ThumbStats,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import PlayDeckList from '../PlayDeckList.svelte';

	let { blob: fhv }: CampaignWidgetProps<CampaignFhv> = $props();

	const HEMLOCK_CURSE_CODE = '10685';
	const curse = $derived(fhv?.curse);
</script>

{#if curse?.cursed.length}
	<div class="space-y-4">
		<ThumbStats>
			{#snippet thumb()}<CardThumb code={HEMLOCK_CURSE_CODE} tone="danger" objectTop />{/snippet}
			<StatNumbers
				rows={[
					[
						{ value: curse.cursed.length, label: m.campaign_fhv_curse_total() },
						{ tally: curse.plays, label: m.campaign_fhv_curse_plays() }
					]
				]}
			/>
		</ThumbStats>
		<PlayDeckList items={curse.cursed} title={m.campaign_fhv_curse_list_heading()} />
	</div>
{:else}
	<WidgetEmpty>{m.campaign_fhv_curse_empty()}</WidgetEmpty>
{/if}
