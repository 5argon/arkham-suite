<!--
@component
One deck's Earned Story Assets/Weaknesses box to edit. A deck with its cards fills its box; picking
or removing cards here, or crossing off one the campaign can take out of a deck, saves the difference
as edits on top of the deck (`story-cards.ts`), each as it is made. The pool is the story cards campaign-data lists for the campaign and its side stories,
and every basic weakness, or every campaign's once unlocked (cards carried over).
-->
<script lang="ts">
	import type { Card } from '@5argon/arkham-kohaku';
	import { Button, CardForm, Checkbox, FaIconType, GuideLink, Modal } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode, getAllCards } from '$lib/card-data';
	import ListTable from '$lib/components/ListTable.svelte';
	import { TABLE_ROW } from '$lib/components/list-table';
	import {
		campaignStoryCodes,
		crossableStoryCards,
		earnedStoryBox,
		noStoryCardEdits,
		storyCardEdits,
		storyCardPool,
		storyEditsFor,
		withStoryCardEdits,
		type StoryCardEdits,
		type StoryEntry
	} from '$lib/campaign/records/story-cards';
	import { standalonesFromLogs } from '$lib/campaign/records/recorded-state';
	import { investigatorName } from '$lib/campaign/decks/card-identity';
	import type { DeckRecord } from '$lib/database/document';
	import StoryCardLine from './StoryCardLine.svelte';
	import type { StoryLog } from './types';

	interface Props {
		/** The deck whose box is open; null while closed. */
		deck: DeckRecord | null;
		story: StoryLog;
		onClose: () => void;
	}
	let { deck, story, onClose }: Props = $props();

	let everyCampaign = $state(false);

	const edits = $derived(deck ? storyCardEdits(story.logs).get(deck.id) : undefined);
	const box = $derived(deck ? earnedStoryBox(story.campaignCode, deck, edits) : []);
	const crossable = $derived(crossableStoryCards(story.campaignCode));
	/** Some line can be crossed off, so every line keeps a column for its button. */
	const anyCrossable = $derived(box.some((e) => e.crossed || crossable.has(e.code)));
	/** A deck recorded with its cards fills the box, even when it holds no story card. */
	const fromDeck = $derived(!!deck?.versions.length);
	const edited = $derived(!!edits && Object.values(edits).some((codes) => codes.length > 0));

	/** The cards offered: those the box doesn't have yet. */
	const pool = $derived.by((): Card[] => {
		if (!deck) return [];
		const held = new Set(box.map((e) => e.code));
		return storyCardPool(
			getAllCards(),
			everyCampaign
				? null
				: campaignStoryCodes(
						story.campaignCode,
						standalonesFromLogs(story.logs).map((s) => s.standalone)
					)
		).filter((c) => !held.has(c.code));
	});

	function save(next: StoryCardEdits) {
		if (deck) story.onChange(withStoryCardEdits(story.logs, deck.id, next));
	}
	function setBox(next: StoryEntry[]) {
		if (deck) save(storyEditsFor(story.campaignCode, deck, next));
	}
	const toggleCrossed = (code: string) =>
		setBox(
			box.map((e) =>
				e.code !== code ? e : e.crossed ? { code: e.code } : { code: e.code, crossed: true }
			)
		);
</script>

<Modal
	isOpen={deck !== null}
	{onClose}
	title={deck
		? m.archive_story_cards_modal_title({
				name: investigatorName(deck.investigator.investigatorCode)
			})
		: ''}
	maxWidth="md"
>
	{#if deck}
		<!-- One size whatever is in the box, with room for the search's results; a longer list scrolls in
		     the modal. On a phone the results are wider than the modal, so they end at its edge. -->
		<div class="-mx-1 h-[min(68vh,36rem)] space-y-3 overflow-x-clip px-1 py-2">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<Checkbox
					label={m.archive_story_cards_every_campaign()}
					checked={everyCampaign}
					onChange={() => (everyCampaign = !everyCampaign)}
				/>
				<GuideLink
					href="/guides/archive/players-and-decks#earned-story-assets-weaknesses"
					label={m.common_read_guide()}
				/>
			</div>
			{#if fromDeck}
				<p class="text-primary-400 text-xs italic">{m.archive_story_cards_from_deck()}</p>
			{/if}
			<CardForm
				label={m.archive_story_cards_label()}
				cards={pool}
				onSelect={(card) => setBox([...box, { code: card.code }])}
			/>
			{#if box.length}
				<ListTable>
					{#each box as { code, crossed } (code)}
						{@const card = cardByCode(code)}
						{#if card}
							<tr class={TABLE_ROW}>
								{#if anyCrossable}
									<td class="w-0 py-1 pl-2 align-middle">
										{#if crossed || crossable.has(code)}
											<Button
												label={crossed ? m.archive_logs_restore() : m.archive_logs_cross_off()}
												icon={FaIconType.Strikethrough}
												hideLabel
												highlighted={crossed}
												onClick={() => toggleCrossed(code)}
											/>
										{/if}
									</td>
								{/if}
								<td class="max-w-0 px-2 py-1 align-middle"><StoryCardLine {card} {crossed} /></td>
								<td class="w-0 py-1 pr-2 align-middle">
									<Button
										label={m.archive_logs_remove()}
										icon={FaIconType.Delete}
										danger
										hideLabel
										onClick={() => setBox(box.filter((e) => e.code !== code))}
									/>
								</td>
							</tr>
						{/if}
					{/each}
				</ListTable>
			{/if}
			{#if fromDeck && edited}
				<Button
					label={m.archive_story_cards_match_deck()}
					onClick={() => save(noStoryCardEdits())}
				/>
			{/if}
		</div>
	{/if}
</Modal>
