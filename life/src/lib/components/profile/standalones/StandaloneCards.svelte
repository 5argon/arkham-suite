<!-- @component The cards a standalone scenario can add to a deck, as full scans the way the reward widget shows its reward card: earned ones lit and unearned ones dimmed, each with the difficulties it was earned on and how many times (hovering adds the card it comes from), under how many of them were ever earned. -->
<script lang="ts">
	import type { Card } from '@5argon/arkham-kohaku';
	import type { Difficulty } from '$lib/campaign/profile/profile-settings';
	import type { StandaloneRules } from '$lib/campaign/standalones/rules';
	import { ALL_DIFFICULTIES } from '$lib/campaign/profile/profile-settings';
	import { tallyDetail } from '$lib/campaign/utils/difficulty';
	import type { Tally } from '$lib/campaign/utils/tally';
	import { cardByCode } from '$lib/card-data';
	import {
		CardScanWall,
		DifficultyCoin,
		HoverTip,
		HoverTipState,
		StatNumbers
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		rules,
		tallies,
		earned
	}: {
		rules: StandaloneRules | null;
		tallies: Record<string, Tally> | null;
		/** How many of the cards any play earned. */
		earned: number;
	} = $props();

	type Item = { card: Card; count: number; tally: Tally | null; from: string | null };
	const items = $derived(
		(rules?.cards ?? []).flatMap((r): Item[] => {
			const card = cardByCode(r.code);
			if (!card) return [];
			const tally = tallies?.[r.code] ?? null;
			const from = r.from ? (cardByCode(r.from)?.name ?? null) : null;
			return [{ card, count: tally?.total ?? 0, tally, from }];
		})
	);

	const detail = (i: Item): string => {
		const times = tallyDetail(i.tally ?? undefined, m.standalones_cards_never, (t) =>
			m.standalones_cards_times({ times: t })
		);
		return i.from ? `${i.from} · ${times}` : times;
	};
	const earnedOn = (i: Item): Difficulty[] =>
		ALL_DIFFICULTIES.filter((d) => (i.tally?.byDifficulty[d] ?? 0) > 0);

	const tip = new HoverTipState();
</script>

<div class="space-y-4">
	<StatNumbers
		rows={[
			{
				keepEmpty: true,
				stats: [{ value: earned, of: items.length, label: m.standalones_cards_earned() }]
			}
		]}
	/>
	<CardScanWall {items} dimUnused width={150}>
		{#snippet badge(i)}
			<div
				role="img"
				aria-label={detail(i)}
				class="mt-1.5 flex min-h-6 cursor-default flex-wrap items-center justify-center gap-1.5 text-xs"
				onmouseenter={(e) => tip.showText(detail(i), e)}
				onmouseleave={tip.hide}
			>
				{#each earnedOn(i) as d (d)}
					<DifficultyCoin difficulty={d} {tip} />
				{/each}
				{#if i.count}
					<span class="text-primary-600 dark:text-primary-300 tabular-nums">×{i.count}</span>
				{:else}
					<span class="text-primary-400 dark:text-primary-500">{m.standalones_cards_never()}</span>
				{/if}
			</div>
		{/snippet}
	</CardScanWall>
</div>
<HoverTip {tip} />
