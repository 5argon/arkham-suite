<!-- @component How much of a set of cards was used, "52% used (23 / 44)", with a gauge of the share. One star from 75%, two from 90%, three when every one was used; the stars hover to what they stand for. `small`, `brief` and `under` fit it to tighter places, and `lead` puts a heading on its line. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { shareMark, sharePercent } from '$lib/campaign/decks/card-views';
	import * as m from '$lib/paraglide/messages.js';
	import HoverTip from './HoverTip.svelte';
	import { HoverTipState } from './hover-tip.svelte';
	import { COUNT_ACCENT } from './tones';

	let {
		played,
		total,
		label = null,
		lead,
		text: wording,
		small = false,
		brief = false,
		under = false
	}: {
		played: number;
		total: number;
		/** Leads the line: "Level 0". */
		label?: string | null;
		/** A heading that leads the line, in place of a label. */
		lead?: Snippet;
		/** In place of "52% used (23 / 44)", for a set of something else than cards. */
		text?: string;
		/** For a part of a set whose whole has its own line. */
		small?: boolean;
		/** Only "23/44"; it hovers to the whole text. */
		brief?: boolean;
		/** A thin gauge under the line, as wide as the box, in place of one beside the text. */
		under?: boolean;
	} = $props();

	const percent = $derived(sharePercent({ played, total }));
	const mark = $derived(shareMark({ played, total }));
	const text = $derived(wording ?? m.cards_utilization_used({ played, total, percent }));
	const markLabel = $derived(
		mark === 3
			? m.cards_utilization_all()
			: m.cards_utilization_over({ percent: mark === 2 ? 90 : 75 })
	);
	const tone = $derived(
		mark === 3 ? `${COUNT_ACCENT} font-semibold` : 'text-primary-600 dark:text-primary-400'
	);

	const tip = new HoverTipState();
</script>

{#snippet gauge(size: string)}
	<span
		aria-hidden="true"
		class="bg-primary-100 dark:bg-primary-800 block overflow-hidden rounded-full {size}"
	>
		<span
			class="bg-primary-400 dark:bg-primary-500 block h-full rounded-full"
			style="width: {percent}%"
		></span>
	</span>
{/snippet}

{#snippet stars()}
	{#if mark}
		<span
			role="img"
			aria-label={markLabel}
			class="shrink-0 cursor-default leading-none tracking-tighter text-yellow-500 dark:text-yellow-400"
			onmouseenter={(e) => tip.showText(markLabel, e)}
			onmouseleave={tip.hide}>{'★'.repeat(mark)}</span
		>
	{/if}
{/snippet}

<span class="tabular-nums {under ? 'flex w-full flex-col gap-1' : 'inline-flex'}">
	<span
		class="flex items-center {small ? 'gap-x-1.5 text-xs' : 'gap-x-2 text-sm'} {lead
			? ''
			: 'flex-wrap'}"
	>
		{#if lead}
			<span class="min-w-0 text-sm">{@render lead()}</span>
		{:else if label}
			<span class="text-primary-700 dark:text-primary-200 font-semibold">{label}</span>
		{/if}
		{#if brief}
			<span
				role="img"
				aria-label={text}
				class="{tone} shrink-0 cursor-default"
				onmouseenter={(e) => tip.showText(text, e)}
				onmouseleave={tip.hide}>{played}/{total}</span
			>
		{:else}
			<span class={tone}>{text}</span>
		{/if}
		{#if under}
			{@render stars()}
		{:else}
			<!-- The gauge and its stars move to a second line together. -->
			<span class="inline-flex items-center {small ? 'gap-1' : 'gap-2'}">
				{@render gauge(small ? 'h-1 w-10' : 'h-1 w-20')}
				{@render stars()}
			</span>
		{/if}
	</span>
	{#if under}{@render gauge('h-0.5 w-full')}{/if}
</span>
{#if mark || brief}<HoverTip {tip} />{/if}
