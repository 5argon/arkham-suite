<!-- @component The stat line the subject tends to pick: each skill, health and sanity averaged over the decks, with the gap to the roster's average. -->
<script lang="ts">
	import { parseArkhamMarkup } from '@5argon/arkham-life-ui';
	import type { StatAverage } from '$lib/campaign/decks/investigator-views';
	import {
		HoverTip,
		HoverTipState,
		WidgetEmpty,
		WidgetNote
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { averages }: { averages: StatAverage[] } = $props();

	const SKILLS = new Set(['willpower', 'intellect', 'combat', 'agility']);
	const one = (n: number) => n.toFixed(1);
	const gap = (a: StatAverage) => Math.round((a.played - a.roster) * 10) / 10;
	const signed = (n: number) => (n === 0 ? '±0' : `${n > 0 ? '+' : '−'}${Math.abs(n).toFixed(1)}`);

	const skills = $derived(averages.filter((a) => SKILLS.has(a.stat)));
	const vitals = $derived(averages.filter((a) => !SKILLS.has(a.stat)));
	const any = $derived(averages.some((a) => a.played > 0));
	const tip = new HoverTipState();
</script>

{#snippet stat(a: StatAverage, big: boolean)}
	{@const g = gap(a)}
	<div
		role="img"
		aria-label="{m.investigators_stat({ stat: a.stat })}: {one(a.played)}"
		class="cursor-default text-center"
		onmouseenter={(e) =>
			tip.show(
				m.investigators_stat({ stat: a.stat }),
				m.investigators_stat_detail({ played: one(a.played), roster: one(a.roster) }),
				e
			)}
		onmouseleave={tip.hide}
	>
		{#if big}
			<div class="text-primary-600 dark:text-primary-300 text-xl leading-none">
				{@html parseArkhamMarkup(`[${a.stat}]`)}
			</div>
		{/if}
		<div
			class="{big
				? 'mt-1 text-3xl'
				: 'text-xl'} leading-none font-bold text-black tabular-nums dark:text-white"
		>
			{one(a.played)}
		</div>
		<div class="text-primary-500 mt-1 text-xs">{m.investigators_stat({ stat: a.stat })}</div>
		<div
			class="mt-0.5 text-xs font-semibold tabular-nums {g > 0
				? 'text-secondary-700 dark:text-secondary-300'
				: 'text-primary-500'}"
		>
			{signed(g)}
		</div>
	</div>
{/snippet}

{#if any}
	<div class="space-y-4">
		<div class="grid grid-cols-4 gap-2">
			{#each skills as a (a.stat)}{@render stat(a, true)}{/each}
		</div>
		<div
			class="border-primary-100 dark:border-primary-800/60 flex justify-center gap-10 border-t pt-3"
		>
			{#each vitals as a (a.stat)}{@render stat(a, false)}{/each}
		</div>
	</div>
	<WidgetNote>{m.investigators_stat_note()}</WidgetNote>
	<HoverTip {tip} />
{:else}
	<WidgetEmpty>{m.investigators_empty()}</WidgetEmpty>
{/if}
