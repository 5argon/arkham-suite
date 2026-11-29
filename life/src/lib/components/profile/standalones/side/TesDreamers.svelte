<!-- @component The Eternal Slumber: the Strength of the Abyss each play ended with; lower means fewer dreamers trapped. -->
<script lang="ts">
	import type { StandaloneTes } from '$lib/campaign/standalones/side/guardians-of-the-abyss';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers, WidgetNote } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { blob }: CampaignWidgetProps<StandaloneTes> = $props();

	const extent = $derived(blob?.dreamersExtent);
</script>

<StatNumbers
	empty={m.standalone_tes_dreamers_empty()}
	rows={extent?.min != null
		? [
				[
					{ value: extent.min, label: m.standalone_tes_dreamers_lowest() },
					{ value: extent.max, label: m.standalone_tes_dreamers_highest() }
				]
			]
		: []}
/>
{#if extent?.min != null}<WidgetNote>{m.standalone_tes_dreamers_note()}</WidgetNote>{/if}
