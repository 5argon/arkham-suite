<!--
@component
Big numbers with captions, in fixed rows. A group with a `heading` gets a centred title; a stat
with a tally hovers to its per-difficulty breakdown and lists the plays behind it when pressed, and one
with `decks` and no breakdown opens them in `modal`, and one with `open` opens what it counts. Groups whose values are all zero or empty are left out, and `empty` shows when nothing is
left.
-->
<script lang="ts" module>
	import type { UsageShare } from '$lib/campaign/decks/card-views';
	import type { Tally } from '$lib/campaign/utils/tally';
	import type { DecksModalContent } from './decks-modal.svelte';

	export interface Stat {
		label: string;
		/** Defaults to the tally's total; null or undefined shows a dash. */
		value?: number | string | null;
		tally?: Tally;
		/** The title of the plays the tally lists when pressed; `label` by default. */
		playsTitle?: string;
		/** A breakdown for a value that is not a tally total. */
		byDifficulty?: Record<string, number>;
		/** What the value is out of, drawn small after it ("3 / 10"). */
		of?: number | string;
		/** A share of cards used, which can earn coverage stars beside its value. */
		share?: UsageShare;
		/** The decks its value counts, opened in `modal` when pressed. */
		decks?: () => DecksModalContent;
		/** A kind of trauma, whose mark leads the label. */
		trauma?: 'physical' | 'mental';
		/** Where pressing the value goes. */
		href?: string;
		/** Opens what the value counts, in the widget's own modal. */
		open?: () => void;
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
	import {
		profileAwards,
		profileCoverageIndicators
	} from '$lib/components/profile/_framework/profile-awards';
	import CoverageStars from './CoverageStars.svelte';
	import DecksButton from './DecksButton.svelte';
	import type { DecksModalState } from './decks-modal.svelte';
	import HoverTip from './HoverTip.svelte';
	import PlaysButton from './PlaysButton.svelte';
	import { HoverTipState } from './hover-tip.svelte';
	import SectionLabel from './SectionLabel.svelte';
	import TraumaMark from '$lib/components/campaign/TraumaMark.svelte';
	import { BIG_NUMBER, COUNT_ACCENT, COUNT_ZERO } from './tones';
	import WidgetEmpty from './WidgetEmpty.svelte';

	let {
		rows,
		logOnly = false,
		fadeZero = false,
		empty,
		modal
	}: {
		rows: (Stat[] | StatGroup)[];
		logOnly?: boolean;
		/** Fades the values of zero, where the zeros are only there to list every option. */
		fadeZero?: boolean;
		/** Shown when no group is left to display. */
		empty?: string;
		/** Where a stat with `decks` opens them; the widget renders its DecksModal. */
		modal?: DecksModalState;
	} = $props();

	const valueOf = (s: Stat) => s.value ?? s.tally?.total ?? null;
	const hasValue = (s: Stat) => {
		const v = valueOf(s);
		return typeof v === 'number' ? v !== 0 : !!v;
	};
	const breakdownOf = (s: Stat) => {
		const byDifficulty = s.byDifficulty ?? s.tally?.byDifficulty;
		return byDifficulty ? difficultyBreakdown(byDifficulty) : '';
	};

	const groups = $derived(
		rows
			.map((r): StatGroup => (Array.isArray(r) ? { stats: r } : r))
			.filter(
				(g) => !(g.nonLog && logOnly) && g.stats.length && (g.keepEmpty || g.stats.some(hasValue))
			)
	);

	const awardOf = profileAwards();
	const indicators = profileCoverageIndicators();
	const number = BIG_NUMBER.lg;
	const tip = new HoverTipState();
</script>

{#snippet shown(s: Stat, value: number | string, klass: string)}
	{#if modal && s.decks && typeof value === 'number' && value > 0}
		<DecksButton label={s.label} {modal} content={s.decks} class={klass}>{value}</DecksButton>
	{:else if s.open}
		<button
			type="button"
			aria-haspopup="dialog"
			aria-label="{s.label}: {value}"
			onclick={s.open}
			class="{klass} cursor-pointer tabular-nums underline decoration-dotted decoration-1 underline-offset-4 hover:opacity-70"
			>{value}</button
		>
	{:else if s.href}
		<a
			href={s.href}
			aria-label="{s.label}: {value}"
			class="{klass} tabular-nums underline decoration-dotted decoration-1 underline-offset-4 hover:opacity-70"
			>{value}</a
		>
	{:else}
		<span class={klass}>{value}</span>
	{/if}
{/snippet}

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
									role="group"
									aria-label="{s.label}: {value}, {breakdown}"
									class="{number} cursor-default"
									onmouseenter={(e) => tip.show(s.label, breakdown, e)}
									onmouseleave={tip.hide}
								>
									{#if s.tally && value === s.tally.total}<PlaysButton
											tally={s.tally}
											label={s.playsTitle ?? s.label}>{value}</PlaysButton
										>{:else}{value}{/if}{@render outOf(s)}
								</div>
							{:else}
								<div class={number}>
									{@render shown(
										s,
										value,
										fadeZero && value === 0
											? COUNT_ZERO
											: award === 100 && indicators().text
												? COUNT_ACCENT
												: ''
									)}{@render outOf(s)}
								</div>
							{/if}
							<div class="text-primary-500 mt-1.5 flex items-center justify-center gap-1 text-sm">
								{#if s.trauma}<TraumaMark kind={s.trauma} />{/if}{s.label}
							</div>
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
