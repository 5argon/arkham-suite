<!-- @component Traces to Nowhere: which Husserl-family suspect was behind the abductions. -->
<script lang="ts">
	import { TTN_CULPRITS, type StandaloneTtn } from '$lib/campaign/standalones/ttn';
	import { tallyDetail } from '$lib/campaign/utils/difficulty';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		LitTileGrid,
		WidgetEmpty,
		WidgetNote,
		type LitTile
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { blob: ttn }: CampaignWidgetProps<StandaloneTtn> = $props();

	const tiles = $derived<LitTile[]>(
		TTN_CULPRITS.map((c) => {
			const t = ttn?.culprits[c.id];
			return {
				id: c.id,
				code: c.code,
				count: t?.total ?? 0,
				detail: tallyDetail(t, m.standalone_ttn_culprit_never, (times) =>
					m.standalone_ttn_culprit_times({ times })
				)
			};
		})
	);
</script>

{#if tiles.some((t) => t.count > 0)}
	<LitTileGrid {tiles} />
	<WidgetNote>{m.standalone_ttn_note()}</WidgetNote>
{:else}
	<WidgetEmpty>{m.standalone_ttn_empty()}</WidgetEmpty>
{/if}
