<!--
@component
The General tab: title, difficulty, dates, draft, profile visibility, a Major League Arkham round's
score, the photo, a standalone's Standalone Mode Instructions, and the final chaos bag. Every field
saves as it changes.
-->
<script lang="ts">
	import {
		Checkbox,
		DateField,
		RadioButtons,
		SectionSeparator,
		TextInput
	} from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import type { LocalLog } from '$lib/campaign/records/recorded-state';
	import { DIFFICULTY_ORDER, difficultyLabel } from '$lib/campaign/utils/difficulty';
	import { databaseStore } from '$lib/database/database.svelte';
	import {
		type CampaignRecord,
		type Difficulty,
		type DisplayInProfile,
		isStandaloneRecord,
		type RecordGeneralFields
	} from '$lib/database/document';
	import ChaosBagSection from './sections/ChaosBagSection.svelte';
	import MlaSection from './sections/MlaSection.svelte';
	import StandaloneChoicesSection from './sections/StandaloneChoicesSection.svelte';
	import type {
		StandaloneChoiceView,
		StandalonePicks
	} from '$lib/campaign/standalones/standalone-setup';
	import { majorLeagueArkham } from '$lib/features';
	import PhotoSection from './sections/PhotoSection.svelte';
	import { fromDateInput, toDateInput } from './date-input';

	interface Props {
		record: CampaignRecord;
		isStandalone: boolean;
		/** Difficulties a standalone scenario offers; absent = all four. */
		difficultyOptions?: string[];
		/** No campaign log (unspecified campaign) has no chaos bag to record. */
		showChaosBag: boolean;
		/** The rules fix the bag (an MLA run): shown, not edited. */
		chaosBagFixed?: boolean;
		/** A standalone whose scenario has Standalone Mode Instructions: whether it was played with
		 *  them. */
		instructions?: { played: boolean; onChange: (played: boolean) => void };
		/** The choices its Standalone Mode Instructions ask for, and what was picked. */
		standaloneChoices?: StandaloneChoiceView[];
		picks?: StandalonePicks;
		onPick?: (id: string, value: string) => void;
		/** Starting chaos bags per difficulty; null = none. */
		startingBags: Record<string, Record<string, number>> | null;
		chaosBagEntries: LocalLog[];
		onChaosBagChange: (next: LocalLog[]) => void;
		/** The difficulty changed (the page may re-seed the chaos bag). */
		onDifficultyChange: (next: Difficulty, previous: Difficulty) => void;
		/** Ending only was ticked or unticked; absent where it doesn't apply (standalones, no log). */
		onEndingOnlyChange?: (on: boolean) => void;
	}
	let {
		record,
		isStandalone,
		difficultyOptions,
		showChaosBag,
		chaosBagFixed = false,
		instructions,
		standaloneChoices = [],
		picks = {},
		onPick,
		startingBags,
		chaosBagEntries,
		onChaosBagChange,
		onDifficultyChange,
		onEndingOnlyChange
	}: Props = $props();

	const mla = $derived(
		majorLeagueArkham && isStandaloneRecord(record) ? record.majorLeagueArkham : undefined
	);

	const update = (fields: RecordGeneralFields) =>
		databaseStore.updateRecordGeneral(record.id, fields);

	const difficultyChoices = $derived(
		DIFFICULTY_ORDER.filter((d) => !difficultyOptions?.length || difficultyOptions.includes(d)).map(
			(d) => ({ value: d as Difficulty, label: difficultyLabel(d) })
		)
	);
	const displayChoices: { value: DisplayInProfile; label: string }[] = [
		{ value: 'visible', label: m.archive_display_visible() },
		{ value: 'hidden', label: m.archive_display_hidden() }
	];
</script>

<div class="mt-4 max-w-xl space-y-4">
	<TextInput
		label={isStandalone ? m.archive_standalone_title() : m.archive_campaign_name()}
		value={record.title}
		oninput={(title) => update({ title })}
	/>

	{#if difficultyChoices.length <= 1}
		<div>
			<p class="text-primary-500 text-xs">{m.archive_difficulty()}</p>
			<p class="text-primary-700 dark:text-primary-300">
				{difficultyChoices[0]?.label ?? difficultyLabel('standard')}
			</p>
		</div>
	{:else}
		<RadioButtons
			label={m.archive_difficulty()}
			selectedValue={record.difficulty}
			onChange={(next) => {
				const previous = record.difficulty;
				if (next === previous) return;
				update({ difficulty: next });
				onDifficultyChange(next, previous);
			}}
			helpHref="/guides/archive/editing#difficulty"
			choices={difficultyChoices}
		/>
	{/if}

	<DateField
		label={m.archive_start_date()}
		value={toDateInput(record.startDate)}
		onchange={(v) => update({ startDate: fromDateInput(v) })}
		name="startDate"
		helpHref="/guides/archive/editing#start-date"
		clearable
	/>

	<DateField
		label={m.archive_finish_date()}
		value={toDateInput(record.finishDate)}
		onchange={(v) => update({ finishDate: fromDateInput(v) })}
		name="finishDate"
		helpHref="/guides/archive/editing#finish-date"
		clearable
	/>

	<Checkbox
		label={m.archive_draft()}
		checked={record.draft}
		onChange={() => update({ draft: !record.draft })}
		helpHref="/guides/archive/editing#draft-mode"
	/>

	{#if onEndingOnlyChange}
		<Checkbox
			label={m.archive_ending_only()}
			checked={record.endingOnly === true}
			onChange={() => onEndingOnlyChange(record.endingOnly !== true)}
			helpHref="/guides/archive/editing#ending-only"
		/>
	{/if}

	<RadioButtons
		label={m.archive_display_in_profile()}
		selectedValue={record.displayInProfile}
		onChange={(displayInProfile) => update({ displayInProfile })}
		helpHref="/guides/archive/editing#display-in-profile"
		choices={displayChoices}
	/>

	{#if mla}
		<div class="space-y-3">
			<SectionSeparator title={m.archive_mla_heading()} />
			<MlaSection recordId={record.id} {mla} />
		</div>
	{/if}

	<div class="space-y-3">
		<SectionSeparator title={m.archive_photo()} />
		<PhotoSection {record} />
	</div>

	{#if instructions || (standaloneChoices.length && onPick)}
		<div class="space-y-3">
			<SectionSeparator title={m.archive_standalone_mode()} />
			{#if instructions}
				<Checkbox
					label={m.archive_standalone_instructions_played()}
					checked={instructions.played}
					onChange={() => instructions.onChange(!instructions.played)}
					helpHref="/guides/archive/editing#standalone-mode-instructions"
				/>
			{/if}
			{#if standaloneChoices.length && onPick}
				<StandaloneChoicesSection choices={standaloneChoices} {picks} {onPick} />
			{/if}
		</div>
	{/if}

	{#if showChaosBag}
		<div class="space-y-3">
			<SectionSeparator title={m.archive_chaos_bag()} />
			<ChaosBagSection
				fixed={chaosBagFixed}
				{startingBags}
				difficulty={record.difficulty}
				entries={chaosBagEntries}
				onChange={onChaosBagChange}
			/>
		</div>
	{/if}
</div>
