<!-- @component Vertical columns over one scale, each with its figure on top and a label below. -->
<script lang="ts" module>
	export interface ChartColumn {
		id: string;
		label: string;
		value: number;
		/** The figure over the column; defaults to the value. */
		text?: string;
		detail?: string;
	}
</script>

<script lang="ts">
	import HoverTip from './HoverTip.svelte';
	import { HoverTipState } from './hover-tip.svelte';

	let {
		columns,
		wide = false
	}: {
		columns: ChartColumn[];
		/** Wider columns, for labels longer than a number ("20–29 XP"). */
		wide?: boolean;
	} = $props();

	const scale = $derived(Math.max(1, ...columns.map((c) => c.value)));
	const tip = new HoverTipState();
</script>

<div class="flex items-end justify-center gap-1.5">
	{#each columns as c (c.id)}
		<div
			role="img"
			aria-label="{c.label}: {c.text ?? c.value}"
			class="flex {wide
				? 'max-w-20'
				: 'max-w-14'} min-w-0 flex-1 cursor-default flex-col items-center"
			onmouseenter={(e) => tip.show(c.label, c.detail ?? '', e)}
			onmouseleave={tip.hide}
		>
			<span class="text-primary-600 dark:text-primary-300 mb-1 text-xs tabular-nums">
				{c.text ?? c.value}
			</span>
			<div class="flex h-24 w-full items-end">
				<div
					class="bg-secondary-500 w-full rounded-t"
					style="height: {c.value > 0 ? Math.max(3, (c.value / scale) * 100) : 0}%"
				></div>
			</div>
			<span
				class="border-primary-200 dark:border-primary-700 text-primary-500 mt-0 w-full truncate border-t pt-1 text-center text-xs"
			>
				{c.label}
			</span>
		</div>
	{/each}
</div>

<HoverTip {tip} />
