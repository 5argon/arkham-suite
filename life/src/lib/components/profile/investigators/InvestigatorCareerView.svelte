<!-- @component The headline numbers of a set of decks: investigators played, decks, campaigns won (while campaigns show), XP, and the split by class. -->
<script lang="ts">
	import { winRate } from '$lib/campaign/decks/play-record';
	import type { ClassCareer, DeckSums } from '$lib/profile/profile-types';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import {
		SectionLabel,
		ShareBar,
		StatNumbers,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		sums,
		played,
		roster,
		classes = null,
		campaigns
	}: {
		sums: DeckSums;
		/** Distinct investigators played. */
		played: number;
		/** The investigators there are to play. */
		roster: number;
		/** The split by class; null on a class's own page. */
		classes?: ClassCareer[] | null;
		/** Show what comes from campaign records (wins, endings); off while campaigns are hidden. */
		campaigns: boolean;
	} = $props();

	const ctx = getProfileContext();
	const rate = $derived(winRate(sums.record));
</script>

{#if sums.decks}
	<div class="space-y-5">
		<StatNumbers
			rows={[
				[
					{ value: `${played}/${roster}`, label: m.investigators_career_played() },
					{ value: sums.decks, label: m.investigators_career_decks() },
					...(campaigns
						? [
								{
									value: rate === null ? null : `${rate}%`,
									label: m.investigators_career_won({
										wins: sums.record.wins.total,
										plays: sums.record.plays.total
									}),
									tally: sums.record.wins
								}
							]
						: []),
					{ value: sums.xp, label: m.investigators_career_xp() },
					{ value: sums.upgrades, label: m.investigators_career_upgrades() }
				]
			]}
		/>
		{#if classes?.length}
			<div>
				<SectionLabel variant="heading" align="center"
					>{m.investigators_career_by_class()}</SectionLabel
				>
				<ShareBar
					segments={classes.map((c) => ({
						id: c.cls,
						label: m.shared_class({ class: c.cls }),
						value: c.decks,
						tone: c.cls,
						href: `${ctx.base}/investigators/${c.cls}`
					}))}
				/>
			</div>
		{/if}
	</div>
{:else}
	<WidgetEmpty>{m.investigators_empty()}</WidgetEmpty>
{/if}
