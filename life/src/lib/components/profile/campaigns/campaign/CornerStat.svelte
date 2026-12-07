<!-- @component One count in a passport's corner: "×n" over a small caption, hovering to its per-difficulty breakdown. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { difficultyBreakdown } from '$lib/campaign/utils/difficulty';
	import type { Tally } from '$lib/campaign/utils/tally';
	import { COUNT_ACCENT, HoverTip, HoverTipState } from '$lib/components/profile/_primitives';

	let {
		tally,
		label,
		tip: tipTitle,
		details = [],
		class: tone = COUNT_ACCENT,
		icon
	}: {
		tally: Tally;
		/** The caption under the count. */
		label: string;
		/** The hover's title. */
		tip: string;
		/** Hover lines after the difficulty breakdown. */
		details?: string[];
		/** The count's colour. */
		class?: string;
		/** Drawn before the count. */
		icon?: Snippet;
	} = $props();

	const breakdown = $derived(difficultyBreakdown(tally.byDifficulty));
	const tip = new HoverTipState();
</script>

<div
	role="img"
	aria-label="{tipTitle}{breakdown ? ` — ${breakdown}` : ''}"
	class="cursor-default"
	onmouseenter={(e) => tip.show(tipTitle, [breakdown, ...details], e)}
	onmouseleave={tip.hide}
>
	<p class="text-lg font-bold tabular-nums {tone}">
		{@render icon?.()}
		×{tally.total}
	</p>
	<p class="text-primary-500 text-[0.65rem]">{label}</p>
</div>

<HoverTip {tip} />
