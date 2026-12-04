<!-- @component The Blob as a side story: how many campaigns it ended by devouring the universe, and which. -->
<script lang="ts">
	import { getCampaignLog } from '@5argon/arkham-campaign-data';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers, WidgetEmpty, WidgetNote } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { ctx }: CampaignWidgetProps<unknown> = $props();

	const stat = $derived(ctx.standalone);
	const names = $derived(
		(stat?.insertions ?? [])
			.filter((i) => i.lost > 0)
			.map((i) => getCampaignLog(i.family)?.db.name ?? i.family)
	);
</script>

{#if stat?.insertedPlays}
	<StatNumbers
		rows={[
			[
				{ value: stat.insertedPlays, label: m.standalone_blob_inside() },
				{ value: stat.insertedLost, label: m.standalone_blob_devoured_campaigns() }
			]
		]}
	/>
	{#if names.length}
		<WidgetNote>{names.join(' · ')}</WidgetNote>
	{/if}
{:else}
	<WidgetEmpty>{m.standalone_blob_inside_empty()}</WidgetEmpty>
{/if}
