<!--
@component
One deck of the arkham.build import: its banner, where it already is in arkham.life, its last update,
upgrades, XP and where arkham.build kept it. The page decides the rest: an outline, dimming, what a
press on the card does, and the buttons in its last row.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Button, FaIconType } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { Chip, FinishDate } from '$lib/components/profile/_primitives';
	import type { ReviewRow } from '$lib/database/arkham-build-import';
	import RecordedDeckBanner from '../RecordedDeckBanner.svelte';
	import ImportStanding from './ImportStanding.svelte';

	interface Props {
		row: ReviewRow;
		/** Where arkham.build kept the deck, said for people. */
		kept: string;
		/** arkham.build's problem with the deck, said for people. */
		problem: string | null;
		playerName: (playerCode: string) => string;
		onView: () => void;
		outlined?: boolean;
		dimmed?: boolean;
		/** A press anywhere on the card but its header and buttons. */
		onPress?: () => void;
		/** Its last row. */
		action?: Snippet;
	}
	let {
		row,
		kept,
		problem,
		playerName,
		onView,
		outlined = false,
		dimmed = false,
		onPress,
		action
	}: Props = $props();

	const chain = $derived(row.chain);
	const deck = $derived({ investigator: chain.investigator, versions: chain.versions });
	/** Long tags shorten to the width of the banner. */
	const chipFit = 'inline-block max-w-full truncate align-bottom';

	function press(e: MouseEvent) {
		if (!onPress) return;
		if ((e.target as HTMLElement).closest('[role=button], a, button, label, input')) return;
		onPress();
	}
</script>

<!-- A press on the card is a shortcut for its own button, which keyboards use. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div
	class="flex min-w-0 flex-col {outlined
		? 'outline-secondary-500 dark:outline-secondary-400 outline-2 outline-offset-2'
		: ''} {dimmed ? 'opacity-50' : ''} {onPress ? 'cursor-pointer' : ''}"
	onclick={press}
>
	<RecordedDeckBanner {deck} onOpen={onView} showHighlights>
		{#snippet footer()}
			<div class="text-primary-600 dark:text-primary-300 flex flex-col gap-1.5 text-xs">
				<div class="flex items-start gap-2">
					<div class="flex min-w-0 flex-1 flex-col gap-1">
						<ImportStanding standing={row.standing} total={chain.versions.length} {playerName} />
						<p class="flex flex-wrap items-center gap-x-1.5 tabular-nums">
							{#if chain.updatedAt != null}
								<FinishDate ms={chain.updatedAt} />
								<span aria-hidden="true">·</span>
							{/if}
							<span>{m.decks_page_upgrades({ count: chain.upgrades })}</span>
							<span aria-hidden="true">·</span>
							<span>{m.decks_page_xp({ xp: chain.xp })}</span>
							<span aria-hidden="true">·</span>
							<span>{kept}</span>
						</p>
						{#if chain.tags.length || problem}
							<p class="flex min-w-0 flex-wrap gap-1">
								{#if problem}
									<Chip
										class="bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200 {chipFit}"
									>
										{problem}
									</Chip>
								{/if}
								{#each chain.tags as tag (tag)}
									<Chip
										class="bg-primary-100 dark:bg-primary-800 text-primary-700 dark:text-primary-200 {chipFit}"
									>
										{tag}
									</Chip>
								{/each}
							</p>
						{/if}
					</div>
					<div class="shrink-0">
						<Button
							label={m.decks_page_view()}
							icon={FaIconType.Magnify}
							hideLabel
							onClick={onView}
						/>
					</div>
				</div>
				{#if action}
					<div
						class="border-primary-200 dark:border-primary-700 flex min-h-8 flex-wrap items-center gap-x-3 gap-y-1 border-t pt-1.5"
					>
						{@render action()}
					</div>
				{/if}
			</div>
		{/snippet}
	</RecordedDeckBanner>
</div>
