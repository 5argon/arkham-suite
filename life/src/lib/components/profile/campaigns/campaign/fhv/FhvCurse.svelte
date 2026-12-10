<!-- @component The Hemlock Curse: the subject's investigators who finished their meal and took it, newest first. -->
<script lang="ts">
	import type { CampaignFhv } from '$lib/campaign/campaigns/fhv';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { CardThumb, ThumbStats, WidgetEmpty } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import PlayDeckList from '../PlayDeckList.svelte';

	let { blob: fhv }: CampaignWidgetProps<CampaignFhv> = $props();

	const HEMLOCK_CURSE_CODE = '10685';
	const curse = $derived(fhv?.curse);
</script>

{#if curse?.cursed.length}
	<ThumbStats>
		{#snippet thumb()}<CardThumb code={HEMLOCK_CURSE_CODE} tone="danger" objectTop />{/snippet}
		<PlayDeckList items={curse.cursed} title={m.campaign_fhv_curse_list_heading()} />
	</ThumbStats>
{:else}
	<WidgetEmpty>{m.campaign_fhv_curse_empty()}</WidgetEmpty>
{/if}
