<script lang="ts">
	import { goto } from '$app/navigation';
	import {
		Button,
		Checkbox,
		FaIconType,
		HelpParagraph,
		MarginFull,
		PageLead,
		RadioButtons,
		StepProgress,
		TextParagraph
	} from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { playerCardsOnly } from '$lib/features';
	import {
		ALL_DIFFICULTIES,
		type DateDetail,
		type Difficulty
	} from '$lib/campaign/profile/profile-settings';
	import {
		DEFAULT_NEW_DATABASE_ANSWERS,
		chapterQuestions,
		newDatabaseSettings,
		newDatabaseSteps,
		type NewDatabaseAnswers,
		type NewDatabaseStep,
		type TrackedChapters,
		type ProfileShows
	} from '$lib/campaign/profile/new-database-settings';
	import { difficultyLabel } from '$lib/campaign/utils/difficulty';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import DatabaseGate from '$lib/components/DatabaseGate.svelte';
	import OpenDatabaseFile from '$lib/components/database/OpenDatabaseFile.svelte';
	import SectionCard from '$lib/components/SectionCard.svelte';
	import { databaseStore } from '$lib/database/database.svelte';

	let busy = $state(false);

	/** The answers that start the new database's Compile Settings. */
	let answers = $state<NewDatabaseAnswers>(structuredClone(DEFAULT_NEW_DATABASE_ANSWERS));
	const steps = $derived(newDatabaseSteps(answers, playerCardsOnly));
	/** An answer only drops steps after its own, so the current one is always among them. */
	let step = $state<NewDatabaseStep>(
		newDatabaseSteps(DEFAULT_NEW_DATABASE_ANSWERS, playerCardsOnly)[0]
	);
	const index = $derived(steps.indexOf(step));
	const last = $derived(index === steps.length - 1);

	const STEP_TITLES: Record<NewDatabaseStep, () => string> = {
		spoilers: m.database_new_step_spoilers,
		shows: m.database_new_step_shows,
		privacy: m.database_new_step_privacy,
		products: m.database_new_step_products,
		chapterOne: () => m.database_new_step_chapter({ chapter: 1 }),
		chapterTwo: () => m.database_new_step_chapter({ chapter: 2 }),
		standalones: m.database_new_step_standalones,
		difficulty: m.database_new_step_difficulty
	};

	const SHOWS: { value: ProfileShows; label: string }[] = [
		{ value: 'cards', label: m.database_new_shows_cards() },
		{ value: 'campaigns', label: m.database_new_shows_campaigns() },
		{ value: 'both', label: m.database_new_shows_both() }
	];
	const TRACKED: { value: TrackedChapters; label: string }[] = [
		{ value: 'one', label: m.database_new_products_one() },
		{ value: 'two', label: m.database_new_products_two() },
		{ value: 'both', label: m.database_new_products_both() }
	];
	const DATES: { value: DateDetail; label: string }[] = [
		{ value: 'day', label: m.settings_dates_day() },
		{ value: 'month', label: m.settings_dates_month() },
		{ value: 'year', label: m.settings_dates_year() },
		{ value: 'none', label: m.settings_dates_none() }
	];
	const TRACK = [
		{ value: true, label: m.database_new_track() },
		{ value: false, label: m.database_new_ignore() }
	];
	const SHOW = [
		{ value: true, label: m.database_new_show() },
		{ value: false, label: m.database_new_hide() }
	];
	const APART = [
		{ value: false, label: m.database_new_separate_together() },
		{ value: true, label: m.database_new_separate_apart() }
	];
	const RETURN_TO = [
		{ value: false, label: m.database_new_return_to_apart() },
		{ value: true, label: m.database_new_return_to_combine() }
	];
	/** The answer is whether the cards are left out. */
	const OTHER_CARDS = [
		{ value: false, label: m.database_new_count_them() },
		{ value: true, label: m.database_new_leave_out() }
	];

	function toggleTier(t: Difficulty) {
		answers.tiers = answers.tiers.includes(t)
			? answers.tiers.filter((x) => x !== t)
			: ALL_DIFFICULTIES.filter((x) => x === t || answers.tiers.includes(x));
	}

	const canCreate = $derived(!busy && (!steps.includes('difficulty') || answers.tiers.length > 0));

	/** Replacing an open database waits for a yes. */
	let pending = $state(false);

	function handleCreate() {
		if (!canCreate) return;
		if (databaseStore.hasDatabase) pending = true;
		else void create();
	}

	function confirmPending() {
		pending = false;
		void create();
	}

	/** A new database has nobody in it: the players come next. */
	async function create() {
		busy = true;
		await databaseStore.createNew(newDatabaseSettings(answers, playerCardsOnly));
		goto('/players');
	}
</script>

<svelte:head>
	<title>{m.common_page_title({ title: m.database_new_title() })}</title>
</svelte:head>

{#snippet chapter(n: 1 | 2)}
	{@const q = chapterQuestions(answers, n, playerCardsOnly)}
	{@const other = n === 1 ? 2 : 1}
	{#if q.returnTo}
		<div>
			<RadioButtons
				vertical
				label={m.database_new_return_to()}
				choices={RETURN_TO}
				bind:selectedValue={answers.combineReturnTo}
			/>
			<p class="text-primary-500 dark:text-primary-400 mt-1 text-xs">
				{m.database_new_return_to_help()}
			</p>
		</div>
	{/if}
	{#if q.otherChapterCards}
		{#if n === 1}
			<RadioButtons
				vertical
				label={m.database_new_other_cards({ other, chapter: n })}
				choices={OTHER_CARDS}
				bind:selectedValue={answers.chapterOneCardsOnly}
			/>
		{:else}
			<RadioButtons
				vertical
				label={m.database_new_other_cards({ other, chapter: n })}
				choices={OTHER_CARDS}
				bind:selectedValue={answers.chapterTwoCardsOnly}
			/>
		{/if}
	{/if}
{/snippet}

{#snippet forms()}
	<SectionCard title={m.database_new_create_title()}>
		<div class="flex flex-col gap-4">
			<TextParagraph>{m.database_new_questions_intro()}</TextParagraph>

			<StepProgress steps={steps.map((s) => STEP_TITLES[s]())} current={index} />

			<div class="flex flex-col gap-4">
				{#if step === 'spoilers'}
					<TextParagraph>{m.database_new_spoilers_body()}</TextParagraph>
				{:else if step === 'shows'}
					<RadioButtons
						vertical
						label={m.database_new_shows_question()}
						choices={SHOWS}
						bind:selectedValue={answers.shows}
					/>
					<HelpParagraph>{m.database_new_shows_help()}</HelpParagraph>
				{:else if step === 'privacy'}
					<HelpParagraph>{m.database_new_privacy_question()}</HelpParagraph>
					<div>
						<p class="text-primary-900 dark:text-primary-100 mb-1 text-xs">
							{m.database_new_privacy_keep()}
						</p>
						<div class="flex flex-col items-start gap-2">
							{#if !playerCardsOnly}
								<Checkbox
									label={m.database_new_privacy_campaign_names()}
									bind:checked={answers.campaignNames}
								/>
							{/if}
							<Checkbox
								label={m.database_new_privacy_deck_names()}
								bind:checked={answers.deckNames}
							/>
						</div>
					</div>
					<RadioButtons
						vertical
						label={m.database_new_privacy_dates()}
						choices={DATES}
						bind:selectedValue={answers.dates}
					/>
					<HelpParagraph>{m.database_new_privacy_help()}</HelpParagraph>
				{:else if step === 'products'}
					<RadioButtons
						vertical
						label={m.database_new_products_question()}
						choices={TRACKED}
						bind:selectedValue={answers.tracked}
					/>
					<HelpParagraph>{m.database_new_products_help()}</HelpParagraph>
				{:else if step === 'chapterOne'}
					{@render chapter(1)}
				{:else if step === 'chapterTwo'}
					{@render chapter(2)}
				{:else if step === 'standalones'}
					<RadioButtons
						vertical
						label={m.database_new_standalones_question()}
						choices={SHOW}
						bind:selectedValue={answers.showStandalones}
					/>
					<HelpParagraph>{m.database_new_standalones_help()}</HelpParagraph>
					{#if answers.showStandalones}
						<RadioButtons
							vertical
							label={m.database_new_separate_question()}
							choices={APART}
							bind:selectedValue={answers.separateStandaloneMode}
						/>
						<HelpParagraph>{m.settings_separate_standalone_mode_description()}</HelpParagraph>
						<RadioButtons
							vertical
							label={m.database_new_campaign_standalones_question()}
							choices={TRACK}
							bind:selectedValue={answers.trackCampaignStandalones}
						/>
						<HelpParagraph>{m.database_new_campaign_standalones_help()}</HelpParagraph>
					{/if}
				{:else if step === 'difficulty'}
					<div>
						<p class="text-primary-900 dark:text-primary-100 mb-1 text-sm font-semibold">
							{m.database_new_tiers_title()}
						</p>
						<p class="text-primary-500 dark:text-primary-400 mb-2 text-xs">
							{m.database_new_tiers_help()}
						</p>
						<div class="flex flex-wrap gap-4">
							{#each ALL_DIFFICULTIES as t (t)}
								<Checkbox
									label={difficultyLabel(t)}
									checked={answers.tiers.includes(t)}
									onChange={() => toggleTier(t)}
								/>
							{/each}
						</div>
					</div>
				{/if}
			</div>

			{#if last}<TextParagraph>{m.database_new_create_body()}</TextParagraph>{/if}

			<div class="flex flex-wrap gap-2">
				{#if index > 0}
					<Button
						label={m.database_new_back()}
						icon={FaIconType.ArrowLeftBordered}
						disabled={busy}
						onClick={() => (step = steps[index - 1])}
					/>
				{/if}
				{#if last}
					<Button
						label={m.database_new_create_button()}
						icon={FaIconType.Add}
						highlighted
						disabled={!canCreate}
						onClick={handleCreate}
					/>
				{:else}
					<Button
						label={step === 'spoilers' ? m.database_new_agree() : m.database_new_next()}
						icon={FaIconType.ArrowRightBordered}
						highlighted
						onClick={() => (step = steps[index + 1])}
					/>
				{/if}
			</div>
		</div>
	</SectionCard>

	<div class="mt-6">
		<SectionCard title={m.database_new_open_title()}>
			<TextParagraph>{m.database_new_open_body()}</TextParagraph>
			<div class="mt-3">
				<OpenDatabaseFile onOpened={() => goto('/')} confirmReplace disabled={busy} />
			</div>
		</SectionCard>
	</div>
{/snippet}

<MarginFull>
	<PageLead title={m.database_new_title()} description={m.database_new_description()} />

	<!-- The gate holds the forms back until storage has been read: creating earlier would let the
	     late load overwrite the new database. -->
	<DatabaseGate>
		{#snippet empty()}
			{@render forms()}
		{/snippet}
		{#if !busy}
			<HelpParagraph>{m.database_new_already_open()}</HelpParagraph>
		{/if}
		{@render forms()}
	</DatabaseGate>
</MarginFull>

<ConfirmModal
	isOpen={pending}
	title={m.database_replace_title()}
	confirmLabel={m.database_new_create_button()}
	danger
	onConfirm={confirmPending}
	onCancel={() => (pending = false)}
>
	{m.database_new_create_replace_confirm()}
</ConfirmModal>
