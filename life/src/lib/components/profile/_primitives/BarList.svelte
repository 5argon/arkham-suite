<!-- @component Labelled horizontal bars sharing one scale, each with a trailing figure; a row hovers to its detail and can link somewhere. -->
<script lang="ts" module>
	export interface BarRow {
		id: string;
		label: string;
		value: number;
		/** What a full bar stands for; defaults to the list's largest value. */
		max?: number;
		/** The trailing figure; defaults to the value. */
		text?: string;
		/** A card class whose colour fills the bar. */
		tone?: string | null;
		detail?: string;
		href?: string;
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { classTone } from './class-tone';
	import HoverTip from './HoverTip.svelte';
	import { HoverTipState } from './hover-tip.svelte';

	let {
		rows,
		icon
	}: {
		rows: BarRow[];
		/** Drawn before each label. */
		icon?: Snippet<[BarRow]>;
	} = $props();

	const scale = $derived(Math.max(1, ...rows.map((r) => r.value)));
	const width = (r: BarRow) => Math.min(100, (r.value / (r.max ?? scale)) * 100);
	const tip = new HoverTipState();
</script>

{#snippet label(r: BarRow)}
	<span class="flex min-w-0 items-center gap-1.5">
		{#if icon}<span class="shrink-0 leading-none">{@render icon(r)}</span>{/if}
		<span class="truncate">{r.label}</span>
	</span>
{/snippet}

<div
	class="grid grid-cols-[minmax(0,max-content)_minmax(3rem,1fr)_auto] items-center gap-x-3 gap-y-1.5 text-sm"
>
	{#each rows as r (r.id)}
		{#if r.href}
			<a href={r.href} class="min-w-0 text-black hover:underline dark:text-white"
				>{@render label(r)}</a
			>
		{:else}
			<span class="min-w-0 text-black dark:text-white">{@render label(r)}</span>
		{/if}
		<div
			role="img"
			aria-label="{r.label}: {r.text ?? r.value}"
			class="bg-primary-100 dark:bg-primary-800 h-2.5 overflow-hidden rounded"
			onmouseenter={(e) => tip.show(r.label, r.detail ?? '', e)}
			onmouseleave={tip.hide}
		>
			<div class="{classTone(r.tone).fill} h-full rounded" style="width: {width(r)}%"></div>
		</div>
		<span class="text-primary-500 text-right tabular-nums">{r.text ?? r.value}</span>
	{/each}
</div>

<HoverTip {tip} />
