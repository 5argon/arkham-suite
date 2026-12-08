<!-- @component Every deck played in a standalone's Standalone Archives, under the experience tier it was built in (Standalone Mode adds a basic weakness per 10 XP), each with its XP; the leanest tier that won is marked unless the profile hides scenario outcomes. -->
<script lang="ts">
	import type { StandaloneArchiveStat } from '$lib/campaign/outcomes/standalone-archives';
	import { XP_TIERS } from '$lib/campaign/utils/deck-experience';
	import { profileOutcomes } from '$lib/components/profile/_framework/profile-outcomes';
	import { DeckRows, SectionLabel, WidgetEmpty } from '$lib/components/profile/_primitives';
	import type { DeckHistoryEntry } from '$lib/profile/profile-types';
	import * as m from '$lib/paraglide/messages.js';

	let {
		stat,
		history,
		campaigns
	}: {
		stat: StandaloneArchiveStat | null;
		/** The profile's decks, which the scenario's decks are looked up in. */
		history: DeckHistoryEntry[];
		/** Whether the profile shows campaigns. */
		campaigns: boolean;
	} = $props();

	const outcomes = profileOutcomes();
	const byId = $derived(new Map(history.map((d) => [d.id, d])));
	const xpOf = $derived(new Map((stat?.decks ?? []).map((d) => [d.id, d.xp])));
	/** One group per tier with decks, then the decks over the cap. */
	const groups = $derived.by(() => {
		const decks = stat?.decks ?? [];
		const listed = (tier: number | null) =>
			decks.flatMap((d) => {
				const entry = d.tier === tier ? byId.get(d.id) : undefined;
				return entry ? [entry] : [];
			});
		return [
			...XP_TIERS.map((t) => ({
				key: String(t.tier),
				label: t.label,
				best: outcomes.campaign && stat?.bestWinTier === t.tier,
				decks: listed(t.tier)
			})),
			{ key: 'over', label: m.standalones_xp_over(), best: false, decks: listed(null) }
		].filter((g) => g.decks.length);
	});
</script>

{#if groups.length}
	<div class="space-y-4">
		{#each groups as g (g.key)}
			<div>
				<SectionLabel variant="heading" sub={g.best ? m.standalones_best_win() : undefined}
					>{g.label}</SectionLabel
				>
				<DeckRows
					decks={g.decks}
					{campaigns}
					figure={(d) => m.standalones_deck_xp({ xp: xpOf.get(d.id) ?? 0 })}
				/>
			</div>
		{/each}
	</div>
{:else}
	<WidgetEmpty>{m.standalones_no_decks()}</WidgetEmpty>
{/if}
