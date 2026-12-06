<!--
@component
One deck of the arkham.build import list: its banner, where it already is in arkham.life, its last
update, upgrades, XP and where arkham.build kept it. A deck that can come in has a tick, and once
ticked, the player it goes to.
-->
<script lang="ts">
	import { Button, Checkbox, Dropdown, FaIconType } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { Chip, FinishDate } from '$lib/components/profile/_primitives';
	import { canImport, type ReviewRow } from '$lib/database/arkham-build-import';
	import RecordedDeckBanner from '../RecordedDeckBanner.svelte';
	import ImportStanding from './ImportStanding.svelte';

	interface Props {
		row: ReviewRow;
		ticked: boolean;
		onToggle: () => void;
		/** Where arkham.build kept the deck, said for people. */
		kept: string;
		/** arkham.build's problem with the deck, said for people. */
		problem: string | null;
		/** The players a new deck can go to; none when there is only one. */
		playerOptions: { value: string; label: string }[];
		owner: string;
		onOwner: (uid: string) => void;
		playerName: (uid: string) => string;
		onView: () => void;
	}
	let {
		row,
		ticked,
		onToggle,
		kept,
		problem,
		playerOptions,
		owner,
		onOwner,
		playerName,
		onView
	}: Props = $props();

	const chain = $derived(row.chain);
	const importable = $derived(canImport(row.standing));
	const deck = $derived({ investigator: chain.investigator, versions: chain.versions });
	/** Long tags shorten to the width of the banner. */
	const chipFit = 'inline-block max-w-full truncate align-bottom';
</script>

<div
	class="flex min-w-0 flex-col {ticked
		? 'outline-secondary-500 dark:outline-secondary-400 outline-2 outline-offset-2'
		: ''}"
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
						{#if chain.tags.length || (importable && problem)}
							<p class="flex min-w-0 flex-wrap gap-1">
								{#if importable && problem}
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
				{#if importable}
					<div
						class="border-primary-200 dark:border-primary-700 flex min-h-8 flex-wrap items-center gap-x-3 gap-y-1 border-t pt-1.5"
					>
						<Checkbox
							label={row.standing.kind === 'free'
								? m.decks_arkham_build_tick_update()
								: m.decks_arkham_build_tick_add()}
							checked={ticked}
							onChange={onToggle}
							small
						/>
						{#if ticked && row.standing.kind === 'new' && playerOptions.length}
							<div class="w-44">
								<Dropdown
									label={m.decks_arkham_build_col_player()}
									hideLabel
									value={owner}
									options={playerOptions}
									onchange={onOwner}
								/>
							</div>
						{/if}
					</div>
				{/if}
			</div>
		{/snippet}
	</RecordedDeckBanner>
</div>
