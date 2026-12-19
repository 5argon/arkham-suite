<!-- @component An ending-kind icon (better win / win / special / loss) with its name on hover; null shows a dash as wide as a face. When the profile hides best endings, a better win shows as a win. When it hides campaign outcomes, the face is the ending's number in book order instead (given `ending`), saying nothing of which is better. -->
<script lang="ts">
	import { FaIcon, FaIconType } from '@5argon/arkham-life-ui';
	import type { EndingKind } from '$lib/campaign/outcomes/clear-status';
	import { endingNumber, shownKind } from '$lib/campaign/outcomes/ending-numbers';
	import { profileOutcomes } from '$lib/components/profile/_framework/profile-outcomes';
	import HoverTip from './HoverTip.svelte';
	import { HoverTipState } from './hover-tip.svelte';

	let {
		kind,
		label,
		reached = true,
		size = 'text-lg',
		ending = null
	}: {
		kind: EndingKind | null;
		label: string;
		reached?: boolean;
		size?: string;
		/** The ending it stands for, numbered when the profile hides campaign outcomes. */
		ending?: { campaignCode: string; key: string } | null;
	} = $props();

	const ICON: Record<EndingKind, FaIconType> = {
		best: FaIconType.EndingBetterWin,
		win: FaIconType.EndingWin,
		special: FaIconType.EndingSpecial,
		loss: FaIconType.EndingLoss
	};

	const outcomes = profileOutcomes();
	const number = $derived(
		!outcomes.campaign && ending ? endingNumber(ending.campaignCode, ending.key) : null
	);
	const tone = $derived(
		reached ? 'text-primary-700 dark:text-primary-200' : 'text-primary-300 dark:text-primary-700'
	);

	const tip = new HoverTipState();
</script>

<span
	role="img"
	aria-label={label}
	class="inline-flex cursor-default"
	onmouseenter={(e) => tip.showText(label, e)}
	onmouseleave={tip.hide}
>
	{#if kind && number !== null}
		<!-- As wide as a face, so numbers and faces line up in a column. -->
		<span class="{size} {tone} inline-flex w-[1.25em] shrink-0 items-center justify-center">
			<span
				class="inline-flex size-[0.95em] items-center justify-center rounded-full border-[0.09em] border-current"
				><span class="number text-[0.55em] leading-none font-bold tabular-nums">{number}</span
				></span
			>
		</span>
	{:else if kind && outcomes.campaign}
		<FaIcon icon={ICON[shownKind(kind, outcomes)]} class="{size} shrink-0 {tone}" />
	{:else}
		<!-- As wide as a face, so faces and dashes line up in a column. -->
		<span class="{size} text-primary-300 dark:text-primary-600 w-[1.25em] text-center leading-none"
			>—</span
		>
	{/if}
</span>

<HoverTip {tip} />

<style>
	/* The digits' own height, not the font's line box, is what the circle centers: the serif's digits
	   sit low in their line box. */
	.number {
		text-box: trim-both cap alphabetic;
	}
</style>
