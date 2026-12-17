<!--
@component
Each investigator's Earned Story Assets/Weaknesses box of the printed campaign log. A deck with its
cards fills its box; picking or removing cards here saves the difference as edits on top of the deck
(`story-cards.ts`). The pool is the story cards campaign-data lists for the campaign and its side
stories, and every basic weakness, or every campaign's once unlocked (cards carried over).
-->
<script lang="ts">
	import type { Card, CardCode } from '@5argon/arkham-kohaku';
	import {
		Button,
		CardFormMultiple,
		Checkbox,
		GuideLink,
		SectionSeparator
	} from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import {
		earnedStoryBox,
		storyCardEdits,
		storyCardPool,
		storyEditsFor,
		campaignStoryCodes,
		withStoryCardEdits
	} from '$lib/campaign/records/story-cards';
	import { standalonesFromLogs, type LocalLog } from '$lib/campaign/records/recorded-state';
	import { investigatorName } from '$lib/campaign/decks/card-identity';
	import type { DeckRecord } from '$lib/database/document';

	interface Props {
		/** The record's kohaku campaign code. */
		campaignCode: string;
		decks: DeckRecord[];
		cards: Card[];
		localLogs: LocalLog[];
		onLogsChange: (next: LocalLog[]) => void;
	}
	let { campaignCode, decks, cards, localLogs, onLogsChange }: Props = $props();

	let everyCampaign = $state(false);

	const edits = $derived(storyCardEdits(localLogs));
	const codes = $derived(
		campaignStoryCodes(
			campaignCode,
			standalonesFromLogs(localLogs).map((s) => s.standalone)
		)
	);
	const pool = $derived(storyCardPool(cards, everyCampaign ? null : codes));

	/** The pool, plus the cards already in the box that it leaves out, so each still shows. */
	function poolFor(box: readonly string[]): Card[] {
		const inPool = new Set(pool.map((c) => c.code));
		const extra = box.filter((code) => !inPool.has(code));
		return extra.length ? [...pool, ...cards.filter((c) => extra.includes(c.code))] : pool;
	}

	const boxes = $derived(
		decks.map((deck) => {
			const edit = edits.get(deck.id);
			return {
				deck,
				box: earnedStoryBox(deck, edit) as CardCode[],
				// A deck recorded with its cards fills the box, even when it holds no story card.
				fromDeck: deck.versions.length > 0,
				edited: !!edit && (edit.added.length > 0 || edit.removed.length > 0)
			};
		})
	);

	const setBox = (deck: DeckRecord, codes: readonly string[]) =>
		onLogsChange(withStoryCardEdits(localLogs, deck.id, storyEditsFor(deck, codes)));
	const matchDeck = (deck: DeckRecord) =>
		onLogsChange(withStoryCardEdits(localLogs, deck.id, { added: [], removed: [] }));
</script>

<div class="space-y-3">
	<SectionSeparator title={m.archive_story_cards_title()} />
	<div class="flex flex-wrap items-start justify-between gap-2">
		<p class="text-primary-500 text-sm">{m.archive_story_cards_help()}</p>
		<GuideLink
			href="/guides/archive/editing#earned-story-assets-weaknesses"
			label={m.common_read_guide()}
		/>
	</div>
	<Checkbox
		label={m.archive_story_cards_every_campaign()}
		checked={everyCampaign}
		onChange={() => (everyCampaign = !everyCampaign)}
	/>
	{#each boxes as { deck, box, fromDeck, edited } (deck.id)}
		<div class="space-y-1">
			<p class="font-medium text-black dark:text-white">
				{investigatorName(deck.investigator.investigatorCode)}
			</p>
			{#if fromDeck}
				<p class="text-primary-400 text-xs italic">{m.archive_story_cards_from_deck()}</p>
			{/if}
			<CardFormMultiple
				label={m.archive_story_cards_label()}
				cards={poolFor(box)}
				selectedCodes={box}
				onSelectionChange={(codes) => setBox(deck, codes)}
				allowDuplicates={false}
			/>
			{#if fromDeck && edited}
				<Button label={m.archive_story_cards_match_deck()} onClick={() => matchDeck(deck)} />
			{/if}
		</div>
	{/each}
</div>
