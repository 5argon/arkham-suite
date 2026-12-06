<!--
@component
One deck on the Decks page: its banner, with where it was recorded and when, its upgrades and XP, and
buttons to view it and to edit where it lives.
-->
<script lang="ts">
	import { Button, FaIconType } from '@5argon/arkham-life-ui';
	import type { DifficultyTier } from '$lib/campaign/profile/profile-settings';
	import CampaignBadge from '$lib/components/campaign/CampaignBadge.svelte';
	import { Chip, DifficultyCoin, FinishDate } from '$lib/components/profile/_primitives';
	import type { ListDeck } from '$lib/database/deck-list';
	import { campaignName } from '$lib/database/record-names';
	import * as m from '$lib/paraglide/messages.js';
	import { playerCardsOnly } from '$lib/features';
	import ComingSoon from '$lib/components/ComingSoon.svelte';
	import RecordedDeckBanner from './RecordedDeckBanner.svelte';

	interface Props {
		deck: ListDeck;
		onView: () => void;
		/** A free deck's owner and date. */
		onEdit: () => void;
	}
	let { deck, onView, onEdit }: Props = $props();

	const hasList = $derived(deck.versions.length > 0);
	const record = $derived(deck.record);
</script>

<RecordedDeckBanner {deck} onOpen={onView} showHighlights>
	{#snippet footer()}
		<div class="text-primary-600 dark:text-primary-300 flex items-center gap-2 text-xs">
			<div class="flex min-w-0 flex-1 flex-col gap-1">
				<p class="flex min-h-6 min-w-0 items-center gap-1.5">
					{#if record && deck.source === 'campaign'}
						<CampaignBadge campaignCode={record.campaignCode} size="sm" />
						<span class="min-w-0 truncate">{record.title || campaignName(record.campaignCode)}</span
						>
					{:else if record}
						<span class="min-w-0 truncate">{m.decks_page_source_standalone()} · {record.title}</span
						>
					{:else}
						<span>{m.decks_page_source_detached()}</span>
					{/if}
					{#if record?.draft}
						<Chip class="bg-yellow-200 text-yellow-900 dark:bg-yellow-700 dark:text-yellow-100">
							{m.common_draft_badge()}
						</Chip>
					{/if}
				</p>
				<p class="flex flex-wrap items-center gap-x-1.5 tabular-nums">
					{#if record}
						<DifficultyCoin tier={record.difficulty as DifficultyTier} size="size-3.5" />
					{/if}
					{#if deck.date != null}<FinishDate ms={deck.date} />{:else}<span
							>{m.decks_page_undated()}</span
						>{/if}
					<span aria-hidden="true">·</span>
					{#if hasList}
						<span>{m.decks_page_upgrades({ count: deck.upgrades })}</span>
						<span aria-hidden="true">·</span>
						<span>{m.decks_page_xp({ xp: deck.xp })}</span>
					{:else}
						<span>{m.decks_page_no_decklist()}</span>
					{/if}
				</p>
			</div>
			<div class="flex shrink-0 gap-1">
				{#if hasList}
					<Button
						label={m.decks_page_view()}
						icon={FaIconType.Magnify}
						hideLabel
						onClick={onView}
					/>
				{/if}
				{#if record}
					<ComingSoon when={playerCardsOnly}>
						<Button
							label={deck.source === 'campaign'
								? m.decks_page_edit_campaign()
								: m.decks_page_edit_standalone()}
							icon={FaIconType.Edit}
							hideLabel
							onClick={`/archive/edit?id=${record.id}`}
						/>
					</ComingSoon>
				{:else}
					<Button label={m.decks_page_edit()} icon={FaIconType.Edit} hideLabel onClick={onEdit} />
				{/if}
			</div>
		</div>
	{/snippet}
</RecordedDeckBanner>
