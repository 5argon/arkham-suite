<!-- @component Labelled horizontal bars sharing one scale, each with a trailing figure; a row hovers to its detail and can link somewhere. -->
<script lang="ts" module>
	import type { UsageShare } from '$lib/campaign/decks/card-views';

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
		/** A share of cards used, which can earn coverage stars beside its figure. */
		share?: UsageShare;
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import {
		profileAwards,
		profileCoverageIndicators
	} from '$lib/components/profile/_framework/profile-awards';
	import { classTone } from './class-tone';
	import CoverageStars from './CoverageStars.svelte';
	import HoverTip from './HoverTip.svelte';
	import { HoverTipState } from './hover-tip.svelte';
	import { COUNT_ACCENT } from './tones';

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
	const awardOf = profileAwards();
	const indicators = profileCoverageIndicators();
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
		{@const award = r.share ? awardOf(r.share) : null}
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
			class="bg-primary-100 dark:bg-primary-800 h-[11px] overflow-hidden rounded"
			onmouseenter={(e) => tip.show(r.label, r.detail ?? '', e)}
			onmouseleave={tip.hide}
		>
			<!-- Its color is its own (a class, or the list's), so an award doesn't change it. -->
			<div class="{classTone(r.tone).fill} h-full rounded" style="width: {width(r)}%"></div>
		</div>
		<span class="flex items-center justify-end gap-1.5 text-right tabular-nums">
			{#if award}<CoverageStars {award} />{/if}
			<span
				class={award === 100 && indicators().text
					? `${COUNT_ACCENT} font-semibold`
					: 'text-primary-500'}>{r.text ?? r.value}</span
			>
		</span>
	{/each}
</div>

<HoverTip {tip} />
