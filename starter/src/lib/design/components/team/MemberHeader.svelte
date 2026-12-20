<!--
@component
One team member's title block: class-colored strip with the investigator's
name line (plus optional trailing controls), the class-composition bar of the
main deck, and the health / sanity / stats / card-access row newcomers need
at a glance. Shared by the deck areas and the team banner.
-->
<script lang="ts">
	import {
		CardLine,
		CardLineHoverTooltip,
		CardSquare,
		HealthSanity,
		ImageIconCommit
	} from '@5argon/arkham-life-ui';
	import { type Card, CardClass } from '@5argon/arkham-kohaku';
	import clsx from 'clsx';
	import type { Snippet } from 'svelte';

	import AccessSummary from '$lib/design/pages/tool/evergreen-team/setup/AccessSummary.svelte';
	import { accessSummary } from '$lib/tool/evergreen-team/pool';

	interface Prop {
		investigator: Card;
		/**
		 * Main deck copies, in total and by class.
		 */
		mainCount: number;
		classCounts: Partial<Record<CardClass, number>>;
		/**
		 * Controls rendered at the right end of the colored strip.
		 */
		trailing?: Snippet;
		/**
		 * Peek row of small card squares under the stats, clipped to one line.
		 */
		notableCards?: Card[];
		/**
		 * Only the colored strip and the class bar, without the stats row.
		 */
		stripOnly?: boolean;
	}
	const {
		investigator,
		mainCount,
		classCounts,
		trailing,
		notableCards,
		stripOnly = false
	}: Prop = $props();

	// The last card stays after leaving, so the tooltip can animate out.
	let tooltipCard = $state<Card | null>(null);
	let tooltipEl = $state<HTMLElement | null>(null);
	let tooltipVisible = $state(false);

	const deckSize = $derived(investigator.deckRequirements?.size ?? 30);
	const investigatorClass = $derived(investigator.cardClass?.class1 ?? CardClass.Neutral);

	// Class composition of the main deck (fixed items never count), with a
	// final "missing" segment up to the legal deck size. When over the size,
	// segments scale against the current total instead. Segment order follows
	// the investigator's card access order (their classes first, neutral last).
	const classBarOrder = $derived.by(() => {
		const accessOrder = accessSummary(investigator).lines.map((line) => line.cardClass);
		const rest = [
			CardClass.Guardian,
			CardClass.Seeker,
			CardClass.Rogue,
			CardClass.Mystic,
			CardClass.Survivor,
			CardClass.Neutral
		].filter((c) => !accessOrder.includes(c));
		return [...accessOrder, ...rest];
	});
	const classBarSegments = $derived.by(() => {
		const missing = Math.max(0, deckSize - mainCount);
		const denominator = Math.max(deckSize, mainCount);
		const segments = classBarOrder
			.filter((c) => (classCounts[c] ?? 0) > 0)
			.map((c) => ({ key: c as string, count: classCounts[c] ?? 0, colorClass: classBarColor(c) }));
		if (missing > 0) {
			segments.push({ key: 'missing', count: missing, colorClass: 'bar-missing' });
		}
		return { segments, denominator };
	});
	function classBarColor(cardClass: CardClass): string {
		switch (cardClass) {
			case CardClass.Guardian:
				return 'bg-guardian-500';
			case CardClass.Seeker:
				return 'bg-seeker-500';
			case CardClass.Rogue:
				return 'bg-rogue-500';
			case CardClass.Mystic:
				return 'bg-mystic-500';
			case CardClass.Survivor:
				return 'bg-survivor-500';
			case CardClass.Neutral:
				return 'bg-neutral-500';
		}
	}
	function headerColorClass(cardClass: CardClass): string {
		switch (cardClass) {
			case CardClass.Guardian:
				return 'bg-guardian-300 dark:bg-guardian-800';
			case CardClass.Seeker:
				return 'bg-seeker-300 dark:bg-seeker-800';
			case CardClass.Rogue:
				return 'bg-rogue-300 dark:bg-rogue-800';
			case CardClass.Mystic:
				return 'bg-mystic-300 dark:bg-mystic-800';
			case CardClass.Survivor:
				return 'bg-survivor-300 dark:bg-survivor-800';
			case CardClass.Neutral:
				return 'bg-neutral-300 dark:bg-neutral-800';
		}
	}
</script>

<div
	class={clsx(
		'flex items-center justify-between gap-2 rounded-t-lg px-2 py-1',
		headerColorClass(investigatorClass)
	)}
>
	<CardLine noReserveCardTypeIcon hideIcons card={investigator} />
	{#if trailing}
		<span class="flex items-center gap-1.5">
			{@render trailing()}
		</span>
	{/if}
</div>
<div class="flex h-1.5 w-full overflow-hidden">
	{#each classBarSegments.segments as segment (segment.key)}
		<div
			class={clsx('h-full transition-all duration-200', segment.colorClass)}
			style:width="{(segment.count / classBarSegments.denominator) * 100}%"
		></div>
	{/each}
</div>
{#if !stripOnly}
	<div class="flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 px-2 py-1">
		<span class="flex items-center gap-2">
			<HealthSanity health={investigator.health} sanity={investigator.sanity} />
			<ImageIconCommit card={investigator} />
		</span>
		<AccessSummary {investigator} />
	</div>
{/if}
{#if !stripOnly && notableCards !== undefined && notableCards.length > 0}
	<div class="notable-row px-2 pb-1.5">
		{#each notableCards as card (card.code)}
			<div
				role="img"
				aria-label={card.name}
				class="shrink-0"
				onmouseenter={(ev) => {
					tooltipCard = card;
					tooltipEl = ev.currentTarget;
					tooltipVisible = true;
				}}
				onmouseleave={() => (tooltipVisible = false)}
			>
				<CardSquare {card} small />
			</div>
		{/each}
	</div>
	<CardLineHoverTooltip card={tooltipCard} visible={tooltipVisible} referenceElement={tooltipEl} />
{/if}

<style>
	/* Extra squares wrap onto hidden lines, so only whole squares ever show. */
	.notable-row {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.25rem;
		max-height: 1.75rem;
		overflow: hidden;
	}

	.bar-missing {
		background-color: rgba(0, 0, 0, 0.12);
	}

	:global(.dark) .bar-missing {
		background-color: rgba(255, 255, 255, 0.15);
	}
</style>
