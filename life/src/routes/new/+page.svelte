<script lang="ts">
	import { goto } from '$app/navigation';
	import {
		Button,
		Checkbox,
		FaIconType,
		GuideLink,
		HelpParagraph,
		MarginFull,
		RadioButtons,
		StepProgress
	} from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import {
		ALL_DIFFICULTIES,
		type DateDetail,
		type Difficulty
	} from '$lib/campaign/profile/profile-settings';
	import {
		DEFAULT_NEW_DATABASE_ANSWERS,
		coverageQuestions,
		newDatabaseSettings,
		newDatabaseSteps,
		showsAnySection,
		type NewDatabaseAnswers,
		type NewDatabaseStep,
		type TrackedChapters
	} from '$lib/campaign/profile/new-database-settings';
	import { difficultyLabel } from '$lib/campaign/utils/difficulty';
	import DatabaseGate from '$lib/components/DatabaseGate.svelte';
	import OpenDatabaseFile from '$lib/components/database/OpenDatabaseFile.svelte';
	import SectionCard from '$lib/components/SectionCard.svelte';
	import { databaseStore } from '$lib/database/database.svelte';

	let busy = $state(false);

	/** The answers that start the new database's Compile Settings. */
	let answers = $state<NewDatabaseAnswers>(structuredClone(DEFAULT_NEW_DATABASE_ANSWERS));
	const steps = $derived(newDatabaseSteps(answers));
	/** An answer only drops steps after its own, so the current one is always among them. */
	let step = $state<NewDatabaseStep>(newDatabaseSteps(DEFAULT_NEW_DATABASE_ANSWERS)[0]);
	const index = $derived(steps.indexOf(step));
	const last = $derived(index === steps.length - 1);

	const STEP_TITLES: Record<NewDatabaseStep, () => string> = {
		spoilers: m.database_new_step_spoilers,
		shows: m.database_new_step_sections,
		privacy: m.database_new_step_names,
		products: m.database_new_step_products,
		coverage: m.database_new_coverage_settings,
		standalones: m.database_new_step_standalones,
		difficulty: m.database_new_step_difficulty
	};

	/** Each step's heading: its section's name on Compile Settings. */
	const STEP_HEADINGS: Record<NewDatabaseStep, () => string> = {
		spoilers: m.database_new_step_spoilers,
		shows: m.database_new_main_profile_sections,
		privacy: m.database_new_names_and_dates,
		products: m.database_new_tracked_products,
		coverage: m.database_new_coverage_settings,
		standalones: m.database_new_step_standalones,
		difficulty: m.database_new_tracked_difficulty_level
	};

	const TRACKED: { value: TrackedChapters; label: string }[] = [
		{ value: 'one', label: m.database_new_products_one() },
		{ value: 'two', label: m.database_new_products_two() },
		{ value: 'both', label: m.database_new_products_both() }
	];
	const DATES: { value: DateDetail; label: string }[] = [
		{ value: 'day', label: m.database_new_dates_full() },
		{ value: 'month', label: m.database_new_dates_month_and_year() },
		{ value: 'year', label: m.database_new_dates_year_only() },
		{ value: 'none', label: m.database_new_dates_none() }
	];
	/** The step bar, which a new step scrolls back up to when it has scrolled out of view. */
	let stepBar = $state<HTMLElement>();
	function goTo(next: NewDatabaseStep) {
		step = next;
		if (!stepBar) return;
		// Its scroll margin is the sticky header's height plus a gap, in pixels.
		const below = parseFloat(getComputedStyle(stepBar).scrollMarginTop) || 0;
		if (stepBar.getBoundingClientRect().top < below) stepBar.scrollIntoView();
	}

	function toggleTier(t: Difficulty) {
		answers.tiers = answers.tiers.includes(t)
			? answers.tiers.filter((x) => x !== t)
			: ALL_DIFFICULTIES.filter((x) => x === t || answers.tiers.includes(x));
	}

	/** The difficulty step needs at least one level ticked to move on, the sections step one section. */
	const canLeaveStep = $derived(
		step === 'difficulty'
			? answers.tiers.length > 0
			: step === 'shows'
				? showsAnySection(answers)
				: true
	);
	const canCreate = $derived(!busy && canLeaveStep);

	function handleCreate() {
		if (canCreate) void create();
	}

	/** A new database has nobody in it: the players come next. */
	async function create() {
		busy = true;
		await databaseStore.createNew(newDatabaseSettings(answers));
		goto('/players');
	}
</script>

<svelte:head>
	<title>{m.common_page_title({ title: m.database_new_title() })}</title>
</svelte:head>

{#snippet note(text: string)}
	<HelpParagraph>{text}</HelpParagraph>
{/snippet}

{#snippet coverage()}
	{@const q = coverageQuestions(answers)}
	{#if q.returnTo}
		{@render note(m.database_new_return_to_description())}
		<Checkbox
			small
			label={m.database_new_combine_return_to()}
			bind:checked={answers.combineReturnTo}
		/>
	{/if}
	{#if q.chapterCards}
		{@render note(m.database_new_chapter_cards_description())}
		{@render note(m.database_new_chapter_cards_bounded_and_fresh())}
		<div class="flex flex-col items-start gap-2">
			<Checkbox
				small
				label={m.database_new_chapter_one_cards_only()}
				bind:checked={answers.chapterOneCardsOnly}
			/>
			<Checkbox
				small
				label={m.database_new_chapter_two_cards_only()}
				bind:checked={answers.chapterTwoCardsOnly}
			/>
		</div>
	{/if}
{/snippet}

{#snippet forms()}
	<SectionCard title={m.database_new_create_title()}>
		<div class="flex flex-col gap-4">
			{@render note(m.database_new_questions_intro())}

			<div bind:this={stepBar} class="scroll-mt-[calc(var(--header-height)+1rem)]">
				<StepProgress steps={steps.map((s) => STEP_TITLES[s]())} current={index} />
			</div>

			<!-- Every step is laid out the same: its heading, what it does, then the controls. -->
			<section>
				<h3 class="text-primary-900 dark:text-primary-100 text-sm font-semibold">
					{STEP_HEADINGS[step]()}
				</h3>
				{#if step === 'spoilers'}
					{@render note(m.database_new_spoilers_body())}
					<!-- Opens beside the questions, to read along. -->
					<div class="mt-3">
						<GuideLink href="/guides/getting-started" label={m.database_new_getting_started()} />
					</div>
				{:else if step === 'shows'}
					{@render note(m.database_new_shows_help())}
					<div class="flex flex-col items-start gap-2">
						<Checkbox
							small
							label={m.database_new_campaigns()}
							bind:checked={answers.showCampaigns}
						/>
						<Checkbox
							small
							label={m.database_new_player_cards()}
							bind:checked={answers.showPlayerCards}
						/>
						<Checkbox
							small
							label={m.database_new_investigators()}
							bind:checked={answers.showInvestigators}
						/>
					</div>
				{:else if step === 'privacy'}
					{@render note(m.database_new_privacy_question())}
					{@render note(m.database_new_names_description())}
					<div class="flex flex-col items-start gap-2">
						<Checkbox
							small
							label={m.database_new_strip_campaign_names()}
							checked={!answers.campaignNames}
							onChange={() => (answers.campaignNames = !answers.campaignNames)}
						/>
						<Checkbox
							small
							label={m.database_new_strip_deck_names()}
							checked={!answers.deckNames}
							onChange={() => (answers.deckNames = !answers.deckNames)}
						/>
					</div>
					<div class="mt-1">
						<RadioButtons
							vertical
							label={m.database_new_dates()}
							choices={DATES}
							bind:selectedValue={answers.dates}
						/>
					</div>
				{:else if step === 'products'}
					{@render note(m.database_new_products_help())}
					<RadioButtons vertical label="" choices={TRACKED} bind:selectedValue={answers.tracked} />
				{:else if step === 'coverage'}
					{@render coverage()}
				{:else if step === 'standalones'}
					{@render note(m.database_new_standalones_description())}
					{@render note(m.database_new_standalones_make_disappear())}
					<Checkbox
						small
						label={m.database_new_show_standalones()}
						bind:checked={answers.showStandalones}
					/>
					{#if answers.showStandalones}
						<div class="mt-4">
							{@render note(m.database_new_separate_standalone_mode_description())}
							{@render note(m.database_new_separate_standalone_mode_filter_side_story())}
							<Checkbox
								small
								label={m.database_new_separate_standalone_mode()}
								bind:checked={answers.separateStandaloneMode}
							/>
						</div>
						<div class="mt-4">
							{@render note(m.database_new_track_challenges_description())}
							<Checkbox
								small
								label={m.database_new_track_challenges()}
								bind:checked={answers.trackChallenges}
							/>
						</div>
						<div class="mt-4">
							{@render note(m.database_new_track_campaign_scenarios_as_standalone_description())}
							<Checkbox
								small
								disabled
								label={m.database_new_track_campaign_scenarios_as_standalone()}
								checked={false}
							/>
						</div>
					{/if}
				{:else if step === 'difficulty'}
					{@render note(m.database_new_tiers_help())}
					<div class="flex flex-wrap gap-x-4 gap-y-2">
						{#each ALL_DIFFICULTIES as t (t)}
							<Checkbox
								small
								label={difficultyLabel(t)}
								checked={answers.tiers.includes(t)}
								onChange={() => toggleTier(t)}
							/>
						{/each}
					</div>
				{/if}
			</section>

			{#if last}{@render note(m.database_new_create_body())}{/if}

			<div class="flex flex-wrap gap-2">
				{#if index > 0}
					<Button
						label={m.database_new_back()}
						icon={FaIconType.ArrowLeftBordered}
						disabled={busy}
						onClick={() => goTo(steps[index - 1])}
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
						disabled={!canLeaveStep}
						onClick={() => goTo(steps[index + 1])}
					/>
				{/if}
			</div>
		</div>
	</SectionCard>

	<!-- Opening a saved file is offered only before the questions are started. -->
	{#if index === 0}
		<div class="mt-6">
			<SectionCard title={m.database_new_open_title()}>
				<HelpParagraph>{m.database_new_open_body()}</HelpParagraph>
				<div class="mt-3">
					<OpenDatabaseFile onOpened={() => goto('/')} disabled={busy} />
				</div>
			</SectionCard>
		</div>
	{/if}
{/snippet}

<MarginFull>
	<!-- The gate holds the forms back until storage has been read: creating earlier would let the
	     late load overwrite the new database. -->
	<DatabaseGate>
		{#snippet empty()}
			{@render forms()}
		{/snippet}
		<!-- Creating fills the database before the page moves on, so the forms stay until then. A
		     visit with a database open is turned away: it has to be deleted first. -->
		{#if busy}
			{@render forms()}
		{:else}
			<div class="flex flex-col items-center gap-3 p-8 text-center">
				<HelpParagraph>{m.database_new_already_open()}</HelpParagraph>
				<Button highlighted label={m.database_title()} onClick="/database" />
			</div>
		{/if}
	</DatabaseGate>
</MarginFull>
