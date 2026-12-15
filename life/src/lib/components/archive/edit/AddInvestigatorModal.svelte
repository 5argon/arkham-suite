<!--
@component
Pick investigators played without a recorded deck, each with the face (original or parallel) each
side was played with, and the deckbuilding choices its back asks for (a class, an option, a deck size). With `plays`, each also takes how many plays it stands for and one optional
date for all of them. With `choices` (an MLA run's season) only those investigators are offered,
all shown to click, and only their original sides.
-->
<script lang="ts">
	import {
		Button,
		CardForm,
		CardLine,
		DateField,
		Dropdown,
		FaIconType,
		Modal,
		RadioButtons,
		Stepper
	} from '@5argon/arkham-life-ui';
	import { card, type Card } from '@5argon/arkham-kohaku';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode, getAllCards } from '$lib/card-data';
	import type { DeckInvestigator } from '$lib/database/document';
	import { fromDateInput, toDateInput } from './date-input';
	import {
		NO_CHOICES,
		choicesAsked,
		pickInvestigator,
		pickedInvestigator,
		type DeckChoices,
		type InvestigatorPick,
		type InvestigatorSide
	} from './investigator-pick';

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
		/** The only investigators to offer, all shown at once, played on their original sides. */
		choices?: string[];
	}
	let { isOpen, help, plays = false, onClose, onAdd, choices }: Props = $props();

	const choiceCards = $derived(
		(choices ?? []).map((code) => cardByCode(code)).filter((c): c is Card => !!c)
	);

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
		const pick = pickInvestigator(picked);
		const next = choices ? { ...pick, parallel: null } : pick;
		if (!picks.some((p) => p.code === next.code)) picks = [...picks, { ...next, times: 1 }];
	}
	/** Another back asks for other choices, so changing it clears them. */
	function setFace(i: number, face: 'front' | 'back', side: InvestigatorSide) {
		picks = picks.map((p, j) =>
			j === i ? { ...p, [face]: side, ...(face === 'back' ? { choices: NO_CHOICES } : {}) } : p
		);
	}
	function setChoice<K extends keyof DeckChoices>(i: number, key: K, value: DeckChoices[K]) {
		picks = picks.map((p, j) => (j === i ? { ...p, choices: { ...p.choices, [key]: value } } : p));
	}
	/** A choice's options, led by leaving it unrecorded ('' in the dropdown). */
	const unset = { value: '', label: m.archive_add_investigator_choice_unset() };
	const classOptions = (classes: string[]) => [
		unset,
		...classes.map((c) => ({ value: c, label: m.shared_class({ class: c }) }))
	];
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
		{#if choices}
			<ul class="grid grid-cols-1 gap-1 sm:grid-cols-2">
				{#each choiceCards as choice (choice.code)}
					{@const picked = picks.some((p) => p.code === choice.code)}
					<li>
						<button
							type="button"
							class="w-full cursor-pointer rounded border p-1 text-left disabled:cursor-default {picked
								? 'border-secondary-400 bg-secondary-500/10'
								: 'border-primary-200 dark:border-primary-700 hover:bg-primary-100 dark:hover:bg-primary-800'}"
							disabled={picked}
							onclick={() => addPick(choice)}
						>
							<CardLine card={choice} hideQuantity />
						</button>
					</li>
				{/each}
			</ul>
		{:else}
			<CardForm
				cards={investigatorCards}
				filter={card.deckbuildingInvestigatorCardsFilter}
				label={m.archive_add_investigator_search()}
				onSelect={addPick}
			/>
		{/if}
		{#if picks.length}
			<ul class="space-y-2">
				{#each picks as pick, i (pick.code)}
					{@const shown = cardByCode(
						pick.parallel && pick.front === 'parallel' ? pick.parallel : pick.code
					)}
					{@const ask = choicesAsked(pick)}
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
						{#each ask.factions as classes, n (n)}
							<div class="w-40">
								<Dropdown
									label={ask.factions.length > 1
										? m.archive_add_investigator_class_n({ n: n + 1 })
										: m.archive_add_investigator_class()}
									options={classOptions(classes)}
									value={(n === 0 ? pick.choices.faction : pick.choices.faction2) ?? ''}
									onchange={(v) => setChoice(i, n === 0 ? 'faction' : 'faction2', v || null)}
								/>
							</div>
						{/each}
						{#if ask.options.length}
							<div class="w-48">
								<Dropdown
									label={m.archive_add_investigator_option()}
									options={[
										unset,
										...ask.options.map((id) => ({
											value: id,
											label: m.shared_deck_option({ id })
										}))
									]}
									value={pick.choices.option ?? ''}
									onchange={(v) => setChoice(i, 'option', v || null)}
								/>
							</div>
						{/if}
						{#if ask.deckSizes.length}
							<div class="w-40">
								<Dropdown
									label={m.archive_add_investigator_deck_size()}
									options={[
										unset,
										...ask.deckSizes.map((n) => ({
											value: String(n),
											label: m.shared_deck_option_deck_size({ count: n })
										}))
									]}
									value={pick.choices.deckSize == null ? '' : String(pick.choices.deckSize)}
									onchange={(v) => setChoice(i, 'deckSize', v ? Number(v) : null)}
								/>
							</div>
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
