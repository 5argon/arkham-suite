<!-- @component An inline number for table cells; hovers to its per-difficulty breakdown, and a tally's lists the plays behind it when pressed (titled `label`). -->
<script lang="ts">
	import { difficultyBreakdown, nTimes } from '$lib/campaign/utils/difficulty';
	import type { Tally } from '$lib/campaign/utils/tally';
	import HoverTip from './HoverTip.svelte';
	import PlaysButton from './PlaysButton.svelte';
	import { HoverTipState } from './hover-tip.svelte';

	let {
		value,
		tally = null,
		byDifficulty = null,
		class: klass = '',
		format = nTimes,
		label = ''
	}: {
		/** Defaults to the tally's total. */
		value?: number | string;
		tally?: Tally | null;
		byDifficulty?: Record<string, number> | null;
		class?: string;
		/** Renders each tier's value in the breakdown. */
		format?: (n: number) => string;
		/** What it counts: the title of the plays it lists. Without one, it lists none. */
		label?: string;
	} = $props();

	const shown = $derived(value ?? tally?.total ?? 0);
	const tiers = $derived(byDifficulty ?? tally?.byDifficulty ?? null);
	const breakdown = $derived(tiers ? difficultyBreakdown(tiers, format) : '');
	const tip = new HoverTipState();
</script>

{#if breakdown}
	<span
		role="group"
		aria-label="{shown} — {breakdown}"
		class="cursor-default {klass}"
		onmouseenter={(e) => tip.show('', breakdown, e)}
		onmouseleave={tip.hide}
		>{#if label && tally}<PlaysButton {tally} {label}>{shown}</PlaysButton
			>{:else}{shown}{/if}</span
	>
	<HoverTip {tip} />
{:else}
	<span class={klass}>{shown}</span>
{/if}
