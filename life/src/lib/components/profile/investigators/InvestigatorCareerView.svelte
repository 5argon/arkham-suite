<!-- @component The headline numbers of a set of decks (investigators played, decks, XP, upgrades), then by class the investigators played and the decks played. -->
<script lang="ts">
	import { sharePercent } from '$lib/campaign/decks/card-views';
	import {
		decksByClass,
		playedByClass,
		playedOf,
		type RosterEntry
	} from '$lib/campaign/decks/investigator-views';
	import type { DeckSums } from '$lib/profile/profile-types';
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
		byClass = true
	}: {
		sums: DeckSums;
		/** The investigators there are to play. */
		roster: RosterEntry[];
		/** Whether to split them by class, which a class's own page has nothing to split. */
		byClass?: boolean;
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
		{#if byClass}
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
					segments={decksByClass(roster).map((c) => ({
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
