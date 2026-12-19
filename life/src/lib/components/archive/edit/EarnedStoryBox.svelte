<!--
@component
A deck's Earned Story Assets/Weaknesses box, as the printed campaign log has one for each
investigator. It always takes three lines, so decks side by side stay even: with more cards than
that, the last line says how many are left. Cards crossed off come last. Its button opens the whole box
to edit (`EarnedStoryModal`).
-->
<script lang="ts">
	import { Button, FaIconType } from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';
	import type { StoryEntry } from '$lib/campaign/records/story-cards';
	import * as m from '$lib/paraglide/messages.js';
	import StoryCardLine from './StoryCardLine.svelte';

	interface Props {
		/** The lines of the box. */
		entries: readonly StoryEntry[];
		onOpen: () => void;
	}
	let { entries, onOpen }: Props = $props();

	const LINES = 3;
	const lines = $derived(
		entries.flatMap(({ code, crossed }) => {
			const card = cardByCode(code);
			return card ? [{ card, crossed }] : [];
		})
	);
	const shown = $derived(lines.length > LINES ? lines.slice(0, LINES - 1) : lines);
	const more = $derived(lines.length - shown.length);
</script>

<div
	class="border-primary-200 dark:border-primary-700 w-full rounded border px-2 pt-1 pb-1.5 text-sm"
>
	<div class="flex items-center justify-between gap-2">
		<p class="text-primary-600 dark:text-primary-300 min-w-0 truncate text-xs font-semibold">
			{m.archive_story_cards_title()}
		</p>
		<Button
			label={m.archive_story_cards_edit()}
			icon={FaIconType.Edit}
			hideLabel
			onClick={onOpen}
		/>
	</div>
	<ul class="grid h-21 auto-rows-[--spacing(7)]">
		{#each shown as { card, crossed } (card.code)}
			<li class="flex min-w-0 items-center"><StoryCardLine {card} {crossed} /></li>
		{:else}
			<li class="text-primary-400 dark:text-primary-500 flex items-center">
				{m.archive_story_cards_none()}
			</li>
		{/each}
		{#if more}
			<li class="flex items-center">
				<button
					type="button"
					class="text-primary-600 dark:text-primary-300 cursor-pointer hover:underline"
					onclick={onOpen}>{m.archive_story_cards_more({ count: more })}</button
				>
			</li>
		{/if}
	</ul>
</div>
