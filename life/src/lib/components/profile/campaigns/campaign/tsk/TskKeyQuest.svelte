<!-- @component A Scarlet Key won on an interlude quest rather than at a scenario: The Bale Engine or The Ruinous Chime. -->
<script lang="ts">
	import type { CampaignTsk } from '$lib/campaign/campaigns/tsk/profile';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		CardThumb,
		StatNumbers,
		ThumbStats,
		WidgetEmpty,
		type Stat
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		blob: tsk,
		quest
	}: CampaignWidgetProps<CampaignTsk> & { quest: 'baleEngine' | 'ruinousChime' } = $props();

	const spec = $derived.by((): { card: string; empty: string; stats: Stat[] } => {
		if (quest === 'baleEngine') {
			const b = tsk?.baleEngine;
			return {
				card: '09769a',
				empty: m.campaign_tsk_bale_empty(),
				stats: b
					? [
							{ tally: b.obtained, label: m.campaign_tsk_bale_obtained() },
							{ tally: b.nairobi, label: m.campaign_tsk_bale_nairobi() },
							{ tally: b.bermuda, label: m.campaign_tsk_bale_bermuda() },
							{ tally: b.fled, label: m.campaign_tsk_bale_fled() },
							{ tally: b.lost, label: m.campaign_tsk_bale_lost() }
						]
					: []
			};
		}
		const c = tsk?.ruinousChime;
		return {
			card: '09770a',
			empty: m.campaign_tsk_chime_empty(),
			stats: c
				? [
						{ tally: c.obtained, label: m.campaign_tsk_chime_obtained() },
						{ tally: c.met, label: m.campaign_tsk_chime_met() },
						{ tally: c.newGuinea, label: m.campaign_tsk_chime_new_guinea() },
						{ tally: c.vanished, label: m.campaign_tsk_chime_vanished() }
					]
				: []
		};
	});
	const anyData = $derived(spec.stats.some((s) => s.tally?.total));
</script>

{#if anyData}
	<ThumbStats>
		{#snippet thumb()}<CardThumb code={spec.card} objectTop />{/snippet}
		<StatNumbers rows={[spec.stats]} />
	</ThumbStats>
{:else}
	<WidgetEmpty>{spec.empty}</WidgetEmpty>
{/if}
