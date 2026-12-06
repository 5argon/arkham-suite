<!-- @component How much of a set of cards was used, "52% used (23 / 44)", with a gauge of the share. One star from 75%, two from 90%, three when every one was used, each only where the profile's settings give it; the stars hover to what they stand for. `small`, `brief` and `under` fit it to tighter places, and `lead` puts a heading on its line. The profile can show the award on the gauge's tone too, and with `frames`, on the border of the box or widget it is the coverage of. -->
<script lang="ts">
	import { untrack, type Snippet } from 'svelte';
	import { sharePercent } from '$lib/campaign/decks/card-views';
	import {
		profileAwards,
		profileCoverageIndicators
	} from '$lib/components/profile/_framework/profile-awards';
	import { claimCoverageFrame, coverageFill } from './coverage-frame.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import CoverageStars from './CoverageStars.svelte';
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
		under = false,
		frames = false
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
		/** It is the coverage of the whole box or widget around it, whose border can show its award. */
		frames?: boolean;
	} = $props();

	const awardOf = profileAwards();
	const percent = $derived(sharePercent({ played, total }));
	const award = $derived(awardOf({ played, total }));
	const indicators = profileCoverageIndicators();
	const fill = $derived(
		coverageFill(award, indicators().bar) ?? 'bg-primary-400 dark:bg-primary-500'
	);
	// Whether it frames is fixed for its life: a line claims its frame once.
	if (untrack(() => frames)) claimCoverageFrame(() => award);
	const text = $derived(wording ?? m.cards_utilization_used({ played, total, percent }));
	const tone = $derived(
		award === 100 && indicators().text
			? `${COUNT_ACCENT} font-semibold`
			: 'text-primary-600 dark:text-primary-400'
	);

	const tip = new HoverTipState();
</script>

<!-- Whole pixels high: a fraction would round up on some rows and down on others. -->
{#snippet gauge(size: string)}
	<span
		aria-hidden="true"
		class="bg-primary-100 dark:bg-primary-800 block overflow-hidden rounded-full {size}"
	>
		<span class="{fill} block h-full rounded-full" style="width: {percent}%"></span>
	</span>
{/snippet}

{#snippet stars()}
	{#if award}<CoverageStars {award} />{/if}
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
				{@render gauge(small ? 'h-[4px] w-10' : 'h-[4px] w-20')}
				{@render stars()}
			</span>
		{/if}
	</span>
	{#if under}{@render gauge('h-[2px] w-full')}{/if}
</span>
{#if brief}<HoverTip {tip} />{/if}
