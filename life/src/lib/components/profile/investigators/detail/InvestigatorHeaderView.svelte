<!-- @component An investigator's banner: portrait, name, stat line, and the subject's decks, record (while campaigns show), XP and first and last play with them. -->
<script lang="ts">
	import { safeMarkup } from '$lib/profile/markup';
	import type { Card } from '@5argon/arkham-kohaku';
	import { investigatorName } from '$lib/campaign/decks/card-identity';
	import { SKILL_STATS, statLine } from '$lib/campaign/decks/investigator-views';
	import { winRate } from '$lib/campaign/decks/play-record';
	import { profileDates } from '$lib/components/profile/_framework/profile-dates';
	import type { InvestigatorCareer } from '$lib/profile/profile-types';
	import {
		InvestigatorPortrait,
		StatNumbers,
		WidgetEmpty,
		WidgetNote,
		classTone
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		card,
		career,
		campaigns
	}: {
		card: Card | null;
		career: InvestigatorCareer | null;
		/** Show what comes from campaign records (wins, endings); off while campaigns are hidden. */
		campaigns: boolean;
	} = $props();

	const dates = profileDates();
	const tone = $derived(classTone(career?.cls ?? card?.cardClass?.class1));
	const skills = $derived(card ? statLine(card).filter((s) => SKILL_STATS.includes(s.stat)) : []);
	const traits = $derived((card?.traits ?? []).filter(Boolean).join(' · '));
	const rate = $derived(career ? winRate(career.record) : null);
</script>

{#if card}
	<div class="@container">
		<div class="flex flex-col gap-4 @2xl:flex-row @2xl:items-center @2xl:gap-6">
			<div class="flex items-center gap-4">
				<InvestigatorPortrait code={card.code} size="h-24 w-24 @2xl:h-28 @2xl:w-28" />
				<div class="min-w-0">
					<p class="{tone.text} text-2xl leading-tight font-bold">{investigatorName(card.code)}</p>
					{#if card.subname}
						<p class="text-primary-600 dark:text-primary-300 text-sm">{card.subname}</p>
					{/if}
					<p class="text-primary-500 mt-0.5 text-xs">
						{m.shared_class({ class: career?.cls ?? String(card.cardClass?.class1 ?? 'neutral') })}
						{#if traits}· {traits}{/if}
					</p>
					<ul class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
						{#each skills as s (s.stat)}
							<li class="flex items-center gap-1" title={m.investigators_stat({ stat: s.stat })}>
								<span class="text-primary-600 dark:text-primary-300">
									{@html safeMarkup(`[${s.stat}]`)}
								</span>
								<span class="font-bold text-black tabular-nums dark:text-white">{s.value}</span>
							</li>
						{/each}
						<li class="text-primary-500 text-xs tabular-nums">
							{m.investigators_header_vitals({
								health: card.health ?? 0,
								sanity: card.sanity ?? 0
							})}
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
								...(campaigns
									? [
											{
												value: rate === null ? null : `${rate}%`,
												label: m.investigators_career_won({
													wins: career.record.wins.total,
													plays: career.record.plays.total
												}),
												tally: career.record.wins
											}
										]
									: []),
								{ value: career.xp, label: m.investigators_career_xp() },
								{ value: career.upgrades, label: m.investigators_career_upgrades() }
							]
						]}
					/>
					{#if dates.shown && career.firstPlayed != null}
						<WidgetNote>
							{career.firstPlayed === career.lastPlayed
								? m.investigators_header_played_on({ date: dates.text(career.firstPlayed) })
								: m.investigators_header_played_between({
										first: dates.text(career.firstPlayed),
										last: dates.text(career.lastPlayed)
									})}
						</WidgetNote>
					{/if}
				{:else}
					<WidgetEmpty>{m.investigators_header_unplayed()}</WidgetEmpty>
				{/if}
			</div>
		</div>
	</div>
{/if}
