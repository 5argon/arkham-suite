<!-- @component The 15 memories as a tiny 5 × 3 grid in flashback order, each square lit when recovered; hovering lists them. -->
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
	const lines = $derived(
		TIC_MEMORIES.map(
			(mem, i) =>
				`${lit.has(mem.id) ? '●' : '○'} ${ticFlashback(i)}. ${logText('tic', `memories_recovered.${mem.id}`)}`
		)
	);
	const title = $derived(m.campaign_tic_mem_grid({ n: lit.size, of: TIC_MEMORIES.length }));
	const tip = new HoverTipState();
</script>

<div
	role="img"
	aria-label={title}
	class="grid w-fit cursor-default grid-cols-5 gap-0.5"
	onmouseenter={(e) => tip.show(title, lines, e)}
	onmouseleave={tip.hide}
>
	{#each TIC_MEMORIES as mem (mem.id)}
		<span
			class="{size} rounded-[2px] {lit.has(mem.id)
				? 'bg-secondary-500 dark:bg-secondary-400'
				: 'bg-primary-200 dark:bg-primary-700'}"
		></span>
	{/each}
</div>
<HoverTip {tip} />
