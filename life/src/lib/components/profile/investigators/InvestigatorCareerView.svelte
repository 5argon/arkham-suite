<!-- @component The headline numbers of a set of decks (investigators played, decks, XP, upgrades), then by class the investigators played and the decks played. -->
<script lang="ts">
	import { sharePercent } from '$lib/campaign/decks/card-views';
	import {
		playedByClass,
		playedOf,
		type RosterEntry
	} from '$lib/campaign/decks/investigator-views';
	import type { ClassCareer, DeckSums } from '$lib/profile/profile-types';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import {
		BarList,
		SectionLabel,
		ShareBar,
		StatNumbers,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		sums,
		roster,
		classes = null
	}: {
		sums: DeckSums;
		/** The investigators there are to play. */
		roster: RosterEntry[];
		/** The decks of each class; null on a class's own page, which has no split by class. */
		classes?: ClassCareer[] | null;
	} = $props();

	const ctx = getProfileContext();
</script>

{#if sums.decks}
	<div class="space-y-5">
		<StatNumbers
			rows={[
				[
					{ value: `${playedOf(roster)}/${roster.length}`, label: m.investigators_career_played() },
					{ value: sums.decks, label: m.investigators_career_decks() },
					{ value: sums.xp, label: m.investigators_career_xp() },
					{ value: sums.upgrades, label: m.investigators_career_upgrades() }
				]
			]}
		/>
		{#if classes?.length}
			<div>
				<SectionLabel variant="heading">{m.investigators_career_played_by_class()}</SectionLabel>
				<BarList
					rows={playedByClass(roster).map((s) => ({
						id: s.cls,
						label: m.shared_class({ class: s.cls }),
						value: s.played,
						max: s.total,
						text: `${s.played}/${s.total}`,
						detail: m.investigators_career_share({ percent: sharePercent(s) }),
						share: s,
						tone: s.cls,
						href: `${ctx.base}/investigators/${s.cls}`
					}))}
				/>
			</div>
			<div>
				<SectionLabel variant="heading">{m.investigators_career_decks_by_class()}</SectionLabel>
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
