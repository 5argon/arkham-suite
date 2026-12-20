<!-- @component A count in a table cell or list: "×n", hovering to its per-difficulty breakdown and, given a `label`, listing a tally's plays when pressed, or a muted dash at zero. -->
<script lang="ts">
	import type { Tally } from '$lib/campaign/utils/tally';
	import CountWithBreakdown from './CountWithBreakdown.svelte';
	import { COUNT_ACCENT } from './tones';

	let {
		value,
		tally = null,
		prefix = '×',
		class: tone = COUNT_ACCENT,
		label = ''
	}: {
		/** Defaults to the tally's total. */
		value?: number;
		tally?: Tally | null;
		/** `+` for a bonus rather than a number of times. */
		prefix?: string;
		/** The colour of a non-zero count. */
		class?: string;
		/** What it counts: the title of the plays a tally's count lists when pressed. */
		label?: string;
	} = $props();

	const n = $derived(value ?? tally?.total ?? 0);
</script>

{#if n > 0}
	<CountWithBreakdown
		value="{prefix}{n}"
		{tally}
		label={value === undefined ? label : ''}
		class="{tone} font-semibold"
	/>
{:else}
	<span class="text-primary-400">—</span>
{/if}
