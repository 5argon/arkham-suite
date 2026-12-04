<!--
@component
Big numbers with captions, in fixed rows. A group with a `heading` gets a centred title; a stat
with a tally hovers to its per-difficulty breakdown. Groups whose values are all zero or empty are
left out, and `empty` shows when nothing is left.
-->
<script lang="ts" module>
	import type { UsageShare } from '$lib/campaign/decks/card-views';
	import type { Tally } from '$lib/campaign/utils/tally';

	export interface Stat {
		label: string;
		/** Defaults to the tally's total; null or undefined shows a dash. */
		value?: number | string | null;
		tally?: Tally;
		/** A breakdown for a value that is not a tally total. */
		byTier?: Record<string, number>;
		/** What the value is out of, drawn small after it ("3 / 10"). */
		of?: number | string;
		/** A share of cards used, which can earn coverage stars beside its value. */
		share?: UsageShare;
	}

	export interface StatGroup {
		heading?: string;
		stats: Stat[];
		/** Hidden in log-only mode. */
		nonLog?: boolean;
		/** Shown even when every value is zero or empty. */
		keepEmpty?: boolean;
	}
</script>

<script lang="ts">
	import { difficultyBreakdown } from '$lib/campaign/utils/difficulty';
	import { profileAwards } from '$lib/components/profile/_framework/profile-awards';
	import CoverageStars from './CoverageStars.svelte';
	import HoverTip from './HoverTip.svelte';
	import { HoverTipState } from './hover-tip.svelte';
	import SectionLabel from './SectionLabel.svelte';
	import { BIG_NUMBER, COUNT_ACCENT, COUNT_ZERO } from './tones';
	import WidgetEmpty from './WidgetEmpty.svelte';

	let {
		rows,
		logOnly = false,
		fadeZero = false,
		empty
	}: {
		rows: (Stat[] | StatGroup)[];
		logOnly?: boolean;
		/** Fades the values of zero, where the zeros are only there to list every option. */
		fadeZero?: boolean;
		/** Shown when no group is left to display. */
		empty?: string;
	} = $props();

	const valueOf = (s: Stat) => s.value ?? s.tally?.total ?? null;
	const hasValue = (s: Stat) => {
		const v = valueOf(s);
		return typeof v === 'number' ? v !== 0 : !!v;
	};
	const breakdownOf = (s: Stat) => {
		const byTier = s.byTier ?? s.tally?.byTier;
		return byTier ? difficultyBreakdown(byTier) : '';
	};

	const groups = $derived(
		rows
			.map((r): StatGroup => (Array.isArray(r) ? { stats: r } : r))
			.filter(
				(g) => !(g.nonLog && logOnly) && g.stats.length && (g.keepEmpty || g.stats.some(hasValue))
			)
	);

	const awardOf = profileAwards();
	const number = BIG_NUMBER.lg;
	const tip = new HoverTipState();
</script>

{#snippet outOf(s: Stat)}
	{#if s.of != null}<span class="text-primary-400 ml-1 text-base font-normal">/ {s.of}</span>{/if}
{/snippet}

{#if groups.length}
	<div class="space-y-4">
		{#each groups as g, i (i)}
			<div>
				{#if g.heading}
					<SectionLabel variant="heading" align="center">{g.heading}</SectionLabel>
				{/if}
				<div class="flex flex-wrap justify-center gap-x-6 gap-y-3">
					{#each g.stats as s (s.label)}
						{@const breakdown = breakdownOf(s)}
						{@const value = valueOf(s) ?? '—'}
						{@const award = s.share ? awardOf(s.share) : null}
						<div class="max-w-32 text-center">
							{#if breakdown}
								<div
									role="img"
									aria-label="{s.label}: {value} — {breakdown}"
									class="{number} cursor-default"
									onmouseenter={(e) => tip.show(s.label, breakdown, e)}
									onmouseleave={tip.hide}
								>
									{value}{@render outOf(s)}
								</div>
							{:else}
								<div class={number}>
									<span
										class={fadeZero && value === 0 ? COUNT_ZERO : award === 100 ? COUNT_ACCENT : ''}
										>{value}</span
									>{@render outOf(s)}
								</div>
							{/if}
							<div class="text-primary-500 mt-1.5 text-sm">{s.label}</div>
							{#if award}
								<div class="mt-1 flex justify-center"><CoverageStars {award} /></div>
							{/if}
						</div>
					{/each}
				</div>
			</div>
		{/each}
	</div>
	<HoverTip {tip} />
{:else if empty}
	<WidgetEmpty>{empty}</WidgetEmpty>
{/if}
