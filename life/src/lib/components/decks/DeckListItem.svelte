<!--
@component
One deck on the Decks page: its investigator, its name, where it was recorded and when, its upgrades
and XP, and buttons to view it and to edit where it lives.
-->
<script lang="ts">
	import { Button, FaIconType } from '@5argon/arkham-life-ui';
	import type { DifficultyTier } from '$lib/campaign/profile/profile-settings';
	import { deckFrontCode, investigatorName } from '$lib/campaign/decks/card-identity';
	import CampaignBadge from '$lib/components/campaign/CampaignBadge.svelte';
	import {
		Chip,
		DifficultyCoin,
		FinishDate,
		InvestigatorPortrait,
		classTone
	} from '$lib/components/profile/_primitives';
	import type { ListDeck } from '$lib/database/deck-list';
	import { campaignName } from '$lib/database/record-names';
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		deck: ListDeck;
		onView: () => void;
		/** A free deck's owner and date. */
		onEdit: () => void;
	}
	let { deck, onView, onEdit }: Props = $props();

	const front = $derived(deckFrontCode(deck.investigator));
	const hasList = $derived(deck.versions.length > 0);
	const record = $derived(deck.record);
</script>

<div
	class="bg-primary-50 dark:bg-primary-900 border-primary-200 dark:border-primary-700 flex items-center gap-3 rounded-lg border p-2 shadow-sm"
>
	<InvestigatorPortrait code={front} size="h-14 w-14" />

	<div class="flex min-w-0 flex-1 flex-col gap-1">
		<div class="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
			<span class="min-w-0 truncate text-sm font-bold text-black dark:text-white">
				{deck.name || investigatorName(front)}
			</span>
			{#if record?.draft}
				<Chip class="bg-yellow-200 text-yellow-900 dark:bg-yellow-700 dark:text-yellow-100">
					{m.archive_draft_badge()}
				</Chip>
			{/if}
			{#if !hasList}
				<Chip>{m.decks_page_no_decklist()}</Chip>
			{/if}
		</div>
		{#if deck.name}
			<p class="{classTone(deck.cls).text} truncate text-xs font-semibold">
				{investigatorName(front)}
			</p>
		{/if}
		<p class="text-primary-500 dark:text-primary-400 flex min-w-0 items-center gap-1.5 text-xs">
			{#if record && deck.source === 'campaign'}
				<CampaignBadge campaignCode={record.campaignCode} size="sm" />
				<span class="min-w-0 truncate">{record.title || campaignName(record.campaignCode)}</span>
			{:else if record}
				<span class="min-w-0 truncate">{m.decks_page_source_standalone()} · {record.title}</span>
			{:else}
				<span>{m.decks_page_source_free()}</span>
			{/if}
		</p>
		<p
			class="text-primary-500 dark:text-primary-400 flex flex-wrap items-center gap-x-1.5 text-xs tabular-nums"
		>
			{#if record}
				<DifficultyCoin tier={record.difficulty as DifficultyTier} size="size-3.5" />
			{/if}
			{#if deck.date != null}<FinishDate ms={deck.date} />{:else}<span
					>{m.decks_page_undated()}</span
				>{/if}
			{#if hasList}
				<span aria-hidden="true">·</span>
				<span>{m.decks_page_upgrades({ count: deck.upgrades })}</span>
				<span aria-hidden="true">·</span>
				<span>{m.decks_page_xp({ xp: deck.xp })}</span>
			{/if}
		</p>
	</div>

	<div class="flex shrink-0 flex-col items-end gap-1">
		<div class="flex flex-col gap-1 sm:flex-row">
			{#if hasList}
				<Button label={m.decks_page_view()} icon={FaIconType.Magnify} hideLabel onClick={onView} />
			{/if}
			{#if record}
				<Button
					label={deck.source === 'campaign'
						? m.decks_page_edit_campaign()
						: m.decks_page_edit_standalone()}
					icon={FaIconType.Edit}
					hideLabel
					onClick={`/archive/edit?id=${record.id}`}
				/>
			{:else}
				<Button label={m.decks_page_edit()} icon={FaIconType.Edit} hideLabel onClick={onEdit} />
			{/if}
		</div>
	</div>
</div>
