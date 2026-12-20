<!--
@component
One deck of the arkham.build import as a line of `ImportDeckTable`: its tick when the step has one,
its investigator's card strip and name, where it already is in arkham.life, its last update, upgrades,
XP, where arkham.build kept it and its tags. The page decides the rest: the tick, dimming, what a press
on the line does, and the buttons at its end.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Button, CardStrip, Checkbox, FaIconType } from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';
	import { deckFrontCode } from '$lib/campaign/decks/card-identity';
	import { Chip, FinishDate } from '$lib/components/profile/_primitives';
	import type { ReviewRow } from '$lib/database/arkham-build-import';
	import * as m from '$lib/paraglide/messages.js';
	import {
		TABLE_CELL,
		TABLE_ROW,
		TABLE_ROW_TICKED,
		TABLE_STAY_CELL,
		TABLE_STAY_END_CELL,
		TABLE_STAY_TICKED
	} from '$lib/components/list-table';
	import ImportStanding from './ImportStanding.svelte';

	interface Props {
		row: ReviewRow;
		/** Where arkham.build kept the deck, said for people. */
		kept: string;
		/** arkham.build's problem with the deck, said for people. */
		problem: string | null;
		playerName: (playerCode: string | null) => string;
		onView: () => void;
		/** The step's tick in front of the deck: kept, added anyway or selected. `null` leaves its place
		 *  empty, for a deck that can't be ticked among those that can. */
		tick?: { checked: boolean; label: string; onChange: () => void } | null;
		dimmed?: boolean;
		/** A press anywhere on the line but its buttons. */
		onPress?: () => void;
		/** The buttons at its end. */
		action?: Snippet;
	}
	let {
		row,
		kept,
		problem,
		playerName,
		onView,
		tick,
		dimmed = false,
		onPress,
		action
	}: Props = $props();

	const chain = $derived(row.chain);
	const card = $derived(cardByCode(deckFrontCode(chain.investigator)));
	const name = $derived(chain.name);
	const ticked = $derived(tick?.checked === true);

	function press(e: MouseEvent) {
		if (!onPress) return;
		if ((e.target as HTMLElement).closest('[role=button], a, button, label, input')) return;
		onPress();
	}
</script>

<!-- A press on the line is a shortcut for its own button, which keyboards use. -->
<tr
	class={[
		TABLE_ROW,
		ticked && TABLE_ROW_TICKED,
		dimmed && 'opacity-50',
		onPress && 'cursor-pointer'
	]}
	onclick={press}
>
	<td class={[TABLE_CELL, TABLE_STAY_CELL, 'max-w-52 sm:max-w-72', ticked && TABLE_STAY_TICKED]}>
		<div class="flex min-w-0 items-center gap-2">
			{#if tick}
				<Checkbox
					small
					hideLabel
					label={tick.label}
					checked={tick.checked}
					onChange={tick.onChange}
				/>
			{:else if tick === null}
				<!-- A small Checkbox's width, so the names line up. -->
				<span aria-hidden="true" class="w-[1.625rem] shrink-0"></span>
			{/if}
			{#if card}<span class="shrink-0 text-2xl leading-none"><CardStrip {card} /></span>{/if}
			<button
				type="button"
				class="min-w-0 cursor-pointer truncate text-left font-semibold hover:underline"
				onclick={onView}>{name || '—'}</button
			>
		</div>
	</td>
	<td class="{TABLE_CELL} text-xs">
		<ImportStanding standing={row.standing} total={chain.versions.length} {playerName} />
	</td>
	<td class="{TABLE_CELL} tabular-nums">
		{#if chain.updatedAt != null}<FinishDate ms={chain.updatedAt} />{/if}
	</td>
	<td class="{TABLE_CELL} text-right tabular-nums">{chain.upgrades}</td>
	<td class="{TABLE_CELL} text-right tabular-nums">{chain.xp}</td>
	<td class={TABLE_CELL}>{kept}</td>
	<td class={TABLE_CELL}>
		<span class="flex max-w-72 gap-1 overflow-hidden">
			{#if problem}
				<Chip class="bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200">{problem}</Chip>
			{/if}
			{#each chain.tags as tag (tag)}
				<Chip class="bg-primary-100 dark:bg-primary-800 text-primary-700 dark:text-primary-200"
					>{tag}</Chip
				>
			{/each}
		</span>
	</td>
	<td class={[TABLE_CELL, TABLE_STAY_END_CELL, 'text-right', ticked && TABLE_STAY_TICKED]}>
		<span class="inline-flex items-center gap-2">
			<Button label={m.decks_page_view()} icon={FaIconType.Magnify} hideLabel onClick={onView} />
			{#if action}{@render action()}{/if}
		</span>
	</td>
</tr>
