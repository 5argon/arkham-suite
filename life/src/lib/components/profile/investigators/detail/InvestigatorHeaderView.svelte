<!-- @component An investigator's banner: portrait, name, stat line, and the subject's decks, record, XP and first and last play with them. -->
<script lang="ts">
	import { getCardImagePath, parseArkhamMarkup } from '@5argon/arkham-life-ui';
	import type { Card } from '@5argon/arkham-kohaku';
	import { winRate } from '$lib/campaign/decks/deck-history';
	import { formatFinishDate } from '$lib/campaign/utils/format-date';
	import type { InvestigatorCareer } from '$lib/profile/profile-types';
	import { StatNumbers, WidgetEmpty, classTone } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { card, career }: { card: Card | null; career: InvestigatorCareer | null } = $props();

	const tone = $derived(classTone(career?.cls ?? card?.cardClass?.class1));
	const skills = $derived([
		{ id: 'willpower', value: card?.skillWillpower ?? 0 },
		{ id: 'intellect', value: card?.skillIntellect ?? 0 },
		{ id: 'combat', value: card?.skillCombat ?? 0 },
		{ id: 'agility', value: card?.skillAgility ?? 0 }
	]);
	const traits = $derived((card?.traits ?? []).filter(Boolean).join(' · '));
	const rate = $derived(career ? winRate(career.record) : null);
</script>

{#if card}
	<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
		<div class="flex items-center gap-4">
			<img
				src={getCardImagePath(card.code, 'square')}
				alt={card.name}
				class="{tone.border} h-24 w-24 shrink-0 rounded-lg border-4 object-cover shadow sm:h-28 sm:w-28"
			/>
			<div class="min-w-0">
				<p class="{tone.text} text-2xl leading-tight font-bold">{card.name}</p>
				{#if card.subname}
					<p class="text-primary-600 dark:text-primary-300 text-sm">{card.subname}</p>
				{/if}
				<p class="text-primary-500 mt-0.5 text-xs">
					{m.shared_class({ class: career?.cls ?? String(card.cardClass?.class1 ?? 'neutral') })}
					{#if traits}· {traits}{/if}
				</p>
				<ul class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
					{#each skills as s (s.id)}
						<li class="flex items-center gap-1" title={m.investigators_stat({ stat: s.id })}>
							<span class="text-primary-600 dark:text-primary-300">
								{@html parseArkhamMarkup(`[${s.id}]`)}
							</span>
							<span class="font-bold text-black tabular-nums dark:text-white">{s.value}</span>
						</li>
					{/each}
					<li class="text-primary-500 text-xs tabular-nums">
						{m.investigators_header_vitals({ health: card.health ?? 0, sanity: card.sanity ?? 0 })}
					</li>
				</ul>
			</div>
		</div>

		<div class="flex-1">
			{#if career}
				<StatNumbers
					rows={[
						[
							{ value: career.decks, label: m.investigators_decks_unit({ count: career.decks }) },
							{
								value: rate === null ? null : `${rate}%`,
								label: m.investigators_career_won({
									wins: career.record.wins.total,
									plays: career.record.plays.total
								}),
								tally: career.record.wins
							},
							{ value: career.xp, label: m.investigators_career_xp() },
							{ value: career.upgrades, label: m.investigators_career_upgrades() }
						]
					]}
				/>
				{#if career.firstPlayed != null}
					<p class="text-primary-500 mt-3 text-center text-xs">
						{career.firstPlayed === career.lastPlayed
							? m.investigators_header_played_on({ date: formatFinishDate(career.firstPlayed) })
							: m.investigators_header_played_between({
									first: formatFinishDate(career.firstPlayed),
									last: formatFinishDate(career.lastPlayed)
								})}
					</p>
				{/if}
			{:else}
				<WidgetEmpty>{m.investigators_header_unplayed()}</WidgetEmpty>
			{/if}
		</div>
	</div>
{/if}
