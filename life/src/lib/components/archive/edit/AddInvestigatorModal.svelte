<!--
@component
Pick investigators played without a recorded deck, each with the face (original or parallel) each
side was played with. With `plays`, each also takes how many plays it stands for and one optional
date for all of them.
-->
<script lang="ts">
	import {
		Button,
		CardForm,
		CardLine,
		DateField,
		FaIconType,
		Modal,
		RadioButtons
	} from '@5argon/arkham-life-ui';
	import { card, type Card } from '@5argon/arkham-kohaku';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode, getAllCards } from '$lib/card-data';
	import type { DeckInvestigator } from '$lib/database/document';
	import { fromDateInput, toDateInput } from './date-input';
	import {
		pickInvestigator,
		pickedInvestigator,
		type InvestigatorPick,
		type InvestigatorSide
	} from './investigator-pick';
	import Stepper from './Stepper.svelte';

	export interface AddedInvestigator {
		investigator: DeckInvestigator;
		/** Plays it stands for; always 1 without `plays`. */
		times: number;
	}

	interface Props {
		isOpen: boolean;
		help: string;
		/** Ask how many plays each stands for, and when. */
		plays?: boolean;
		onClose: () => void;
		onAdd: (added: AddedInvestigator[], date: number | null) => void;
	}
	let { isOpen, help, plays = false, onClose, onAdd }: Props = $props();

	const investigatorCards = getAllCards().filter(card.deckbuildingInvestigatorCardsFilter);

	/** The investigators to add, each with the faces chosen for it. */
	let picks = $state<(InvestigatorPick & { times: number })[]>([]);
	let date = $state<number | null>(null);

	function close() {
		picks = [];
		date = null;
		onClose();
	}
	/** Either printing of an investigator picks the same investigator, once. */
	function addPick(picked: Card) {
		const next = pickInvestigator(picked);
		if (!picks.some((p) => p.code === next.code)) picks = [...picks, { ...next, times: 1 }];
	}
	function setFace(i: number, face: 'front' | 'back', side: InvestigatorSide) {
		picks = picks.map((p, j) => (j === i ? { ...p, [face]: side } : p));
	}
	function setTimes(i: number, times: number) {
		picks = picks.map((p, j) => (j === i ? { ...p, times } : p));
	}
	function add() {
		const added = picks.map((p) => ({ investigator: pickedInvestigator(p), times: p.times }));
		const when = date;
		picks = [];
		date = null;
		onAdd(added, when);
	}
	const sideChoices = [
		{ value: 'original' as const, label: m.archive_add_investigator_original() },
		{ value: 'parallel' as const, label: m.archive_add_investigator_parallel() }
	];
</script>

<Modal {isOpen} onClose={close} title={m.archive_add_investigator()} maxWidth="lg">
	<!-- Room for the search results, which would otherwise be clipped by the modal body. -->
	<div class="flex min-h-[28rem] flex-col gap-4 pb-4">
		<p class="text-primary-500 dark:text-primary-400 text-sm">{help}</p>
		<CardForm
			cards={investigatorCards}
			filter={card.deckbuildingInvestigatorCardsFilter}
			label={m.archive_add_investigator_search()}
			onSelect={addPick}
		/>
		{#if picks.length}
			<ul class="space-y-2">
				{#each picks as pick, i (pick.code)}
					{@const shown = cardByCode(
						pick.parallel && pick.front === 'parallel' ? pick.parallel : pick.code
					)}
					<li
						class="border-primary-200 dark:border-primary-700 flex flex-wrap items-end gap-x-4 gap-y-2 rounded border p-2"
					>
						{#if shown}<div class="self-center"><CardLine card={shown} hideQuantity /></div>{/if}
						{#if pick.parallel}
							<RadioButtons
								label={m.archive_add_investigator_front()}
								size="text"
								choices={sideChoices}
								selectedValue={pick.front}
								onChange={(side) => setFace(i, 'front', side)}
							/>
							<RadioButtons
								label={m.archive_add_investigator_back()}
								size="text"
								choices={sideChoices}
								selectedValue={pick.back}
								onChange={(side) => setFace(i, 'back', side)}
							/>
						{/if}
						{#if plays}
							<div class="flex flex-col gap-1">
								<span class="text-primary-700 dark:text-primary-300 text-xs font-semibold">
									{m.decks_page_add_times()}
								</span>
								<Stepper value={pick.times} min={1} onChange={(n) => setTimes(i, n)} />
							</div>
						{/if}
						<div class="ml-auto self-center">
							<Button
								label={m.archive_logs_remove()}
								icon={FaIconType.Delete}
								danger
								hideLabel
								onClick={() => (picks = picks.filter((_, j) => j !== i))}
							/>
						</div>
					</li>
				{/each}
			</ul>
		{/if}
		{#if plays}
			<DateField
				label={m.decks_page_add_date()}
				value={toDateInput(date)}
				onchange={(v) => (date = fromDateInput(v))}
				name="playedOn"
				help={m.decks_page_add_date_help()}
				clearable
			/>
		{/if}
	</div>
	{#snippet footer()}
		<div class="flex justify-end">
			<Button
				label={m.archive_logs_add()}
				highlighted
				disabled={picks.length === 0}
				onClick={add}
			/>
		</div>
	{/snippet}
</Modal>
