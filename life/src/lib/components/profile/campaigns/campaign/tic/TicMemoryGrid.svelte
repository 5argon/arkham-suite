<!-- @component The 15 memories as a tiny 5 × 3 grid in flashback order, each square lit when recovered and hovering to its flashback and whether it was recovered. -->
<script lang="ts">
	import { TIC_MEMORIES } from '$lib/campaign/campaigns/tic';
	import { logText } from '$lib/campaign/records/campaign-log-source';
	import { HoverTip, HoverTipState } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import { ticFlashback } from './tic-labels';

	let {
		recovered,
		size = 'h-2.5 w-2.5'
	}: {
		/** Memory ids recovered. */
		recovered: readonly string[];
		/** Each square's size. */
		size?: string;
	} = $props();

	const lit = $derived(new Set(recovered));
	const cells = TIC_MEMORIES.map((mem, i) => ({
		id: mem.id,
		label: `${ticFlashback(i)}. ${logText('tic', `memories_recovered.${mem.id}`)}`
	}));
	const title = $derived(m.campaign_tic_mem_grid({ n: lit.size, of: TIC_MEMORIES.length }));
	const tip = new HoverTipState();
</script>

<div role="group" aria-label={title} class="grid w-fit cursor-default grid-cols-5 gap-0.5">
	{#each cells as c (c.id)}
		<span
			role="img"
			aria-label="{c.label}: {lit.has(c.id)
				? m.campaign_tic_mem_cell_recovered()
				: m.campaign_tic_mem_cell_missing()}"
			class="{size} rounded-[2px] {lit.has(c.id)
				? 'bg-secondary-500 dark:bg-secondary-400'
				: 'bg-primary-200 dark:bg-primary-700'}"
			onmouseenter={(e) =>
				tip.show(
					c.label,
					lit.has(c.id) ? m.campaign_tic_mem_cell_recovered() : m.campaign_tic_mem_cell_missing(),
					e
				)}
			onmouseleave={tip.hide}
		></span>
	{/each}
</div>
<HoverTip {tip} />
