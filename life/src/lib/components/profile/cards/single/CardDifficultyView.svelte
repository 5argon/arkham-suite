<!-- @component At each tracked difficulty, how many of the decks played on it ran a player card; each count opens its decks. -->
<script lang="ts">
	import { sharePercent } from '$lib/campaign/decks/card-views';
	import type { DifficultyShare } from '$lib/campaign/decks/single-card';
	import type { Difficulty } from '$lib/campaign/profile/profile-settings';
	import {
		DecksButton,
		DecksModal,
		DecksModalState,
		DifficultyCoin,
		WidgetEmpty,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		shares,
		campaigns
	}: {
		shares: DifficultyShare[];
		/** Whether the profile shows campaigns. */
		campaigns: boolean;
	} = $props();

	const modal = new DecksModalState();
	const columns = [
		{ label: m.cards_single_difficulty_col() },
		{ label: m.cards_single_difficulty_with(), align: 'right' as const },
		{ label: m.cards_single_difficulty_played(), align: 'right' as const },
		{ label: m.cards_single_difficulty_share(), align: 'right' as const }
	];
	const name = (d: string) => m.shared_difficulty({ tier: d });
	const TEXT = 'text-black dark:text-white';
</script>

{#if shares.length}
	<WidgetTable {columns} rows={shares} key={(s) => s.difficulty}>
		{#snippet row(s)}
			<td class="{widgetTableCell} {TEXT}">
				<span class="flex items-center gap-1.5">
					<DifficultyCoin difficulty={s.difficulty as Difficulty} size="size-4" />{name(
						s.difficulty
					)}
				</span>
			</td>
			<td class="{widgetTableCell} {TEXT} text-right tabular-nums">
				{#if s.withCard.length && modal.available}
					<DecksButton
						label="{name(s.difficulty)}: {s.withCard.length}"
						{modal}
						content={() => ({
							title: name(s.difficulty),
							summary: m.cards_single_decks_count({ count: s.withCard.length }),
							decks: { listed: s.withCard, hidden: 0, campaigns }
						})}>{s.withCard.length}</DecksButton
					>
				{:else}
					{s.withCard.length}
				{/if}
			</td>
			<td class="{widgetTableCell} {TEXT} text-right tabular-nums">{s.decks.length}</td>
			<td class="{widgetTableCell} {TEXT} text-right tabular-nums"
				>{sharePercent({ played: s.withCard.length, total: s.decks.length })}%</td
			>
		{/snippet}
	</WidgetTable>
	<DecksModal {modal} />
{:else}
	<WidgetEmpty>{m.cards_single_difficulty_empty()}</WidgetEmpty>
{/if}
