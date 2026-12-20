<!-- @component A dive site's glyphs as squares, lit once translated, each hovering to how often it was translated and missed by difficulty. -->
<script lang="ts">
	import { TdcGlyphIcon } from '@5argon/arkham-icon';
	import { getCampaignLog } from '@5argon/arkham-campaign-data';
	import type { CampaignTdc } from '$lib/campaign/campaigns/tdc';
	import { tallyDetail } from '$lib/campaign/utils/difficulty';
	import { HoverTip, HoverTipState } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { tdc, ids }: { tdc: CampaignTdc | null | undefined; ids: string[] } = $props();

	const words = getCampaignLog('tdc')?.en.items ?? {};
	const tip = new HoverTipState();

	const glyphs = $derived(
		ids.map((id) => {
			const translated = tdc?.glyphs.collected[id];
			const missed = tdc?.glyphs.missed[id];
			return {
				id,
				lit: !!translated?.total,
				title: translated?.total ? (words[id] ?? id) : m.campaign_tdc_glyph_never(),
				detail: [
					tallyDetail(
						translated,
						() => '',
						(times) => m.campaign_tdc_glyph_translated({ times })
					),
					tallyDetail(
						missed,
						() => '',
						(times) => m.campaign_tdc_glyph_missed({ times })
					)
				]
			};
		})
	);
</script>

<div class="flex flex-wrap gap-1">
	{#each glyphs as g (g.id)}
		<span
			role="img"
			aria-label={g.title}
			class="flex h-8 w-8 cursor-default items-center justify-center rounded border {g.lit
				? 'border-secondary-400 bg-secondary-100 text-secondary-700 dark:bg-secondary-900 dark:text-secondary-300'
				: 'border-primary-200 text-primary-300 dark:border-primary-700 dark:text-primary-600'}"
			onmouseenter={(e) => tip.show(g.title, g.detail, e)}
			onmouseleave={tip.hide}
			><span class="flex text-[1.25rem]"><TdcGlyphIcon glyph={g.id} /></span></span
		>
	{/each}
</div>
<HoverTip {tip} />
