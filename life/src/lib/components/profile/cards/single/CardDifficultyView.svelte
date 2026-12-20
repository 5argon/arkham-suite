<!-- @component At each tracked difficulty, how many of the decks played on it that could use a player card used it, and how many of those never removed it, each as "X / Y (Z%)". Each count opens its decks. -->
<script lang="ts">
	import type { DifficultyShare } from '$lib/campaign/decks/single-card';
	import type { Difficulty } from '$lib/campaign/profile/profile-settings';
	import {
		DecksModal,
		DecksModalState,
		DifficultyCoin,
		WidgetEmpty,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import UsedOutOf from './UsedOutOf.svelte';

	let {
		shares,
		campaigns
	}: {
		shares: DifficultyShare[];
		/** Whether the profile shows campaigns. */
		campaigns: boolean;
	} = $props();

	const modal = new DecksModalState();
	const columns = $derived([
		{ label: m.cards_single_difficulty_col() },
		{ label: m.cards_single_difficulty_used(), align: 'right' as const },
		{ label: m.cards_single_kept(), align: 'right' as const }
	]);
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
				<UsedOutOf
					decks={s.withCard}
					total={s.decks.length}
					title={name(s.difficulty)}
					{modal}
					{campaigns}
				/>
			</td>
			<td class="{widgetTableCell} {TEXT} text-right tabular-nums">
				{#if s.withCard.length}
					<UsedOutOf
						decks={s.kept}
						total={s.withCard.length}
						title={name(s.difficulty)}
						{modal}
						{campaigns}
					/>
				{:else}—{/if}
			</td>
		{/snippet}
	</WidgetTable>
	<DecksModal {modal} />
{:else}
	<WidgetEmpty>{m.cards_single_difficulty_empty()}</WidgetEmpty>
{/if}
