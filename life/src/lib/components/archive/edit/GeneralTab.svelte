<!--
@component
The General tab: title, difficulty, dates, draft, a campaign's profile visibility, a Major League Arkham round's score, the photo, a standalone's
Standalone Mode Instructions, the side stories played, the Ultimatums and Boons played with, and the final chaos bag. Every field saves as it changes.
-->
<script lang="ts">
	import {
		Checkbox,
		DateField,
		RadioButtons,
		SectionSeparator,
		TextInput
	} from '@5argon/arkham-life-ui';
	import { epicOf } from '$lib/database/document';
	import { campaignBefore, easierThanBefore } from '$lib/campaign/epic/epic';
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
	import SideStoryPicker from './SideStoryPicker.svelte';
	import UltimatumsBoonsSection from './sections/UltimatumsBoonsSection.svelte';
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
		/** A campaign with a log to record: the side stories played in it. */
		sideStories?: { logs: LocalLog[]; onLogsChange: (next: LocalLog[]) => void };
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
		onEndingOnlyChange,
		sideStories
	}: Props = $props();

	const mla = $derived(
		majorLeagueArkham && isStandaloneRecord(record) ? record.majorLeagueArkham : undefined
	);

	const update = (fields: RecordGeneralFields) =>
		databaseStore.updateRecordGeneral(record.id, fields);

	/** The Epic Campaign it is in: its name and Ultimatums and Boons are the epic's. */
	const epic = $derived(
		!isStandalone && databaseStore.doc ? epicOf(databaseStore.doc, record.id) : undefined
	);
	/** The campaign before it in the epic, when it is played easier than that one. */
	const easierThan = $derived(
		epic && databaseStore.doc && easierThanBefore(databaseStore.doc, record)
			? campaignBefore(databaseStore.doc, record)
			: null
	);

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
	<!-- An epic campaign's name is every one of its campaigns' name; the asterisk says so. -->
	{#if epic}
		<TextInput
			label={m.archive_campaign_name()}
			labelNote={m.archive_epic_shared()}
			value={epic.title}
			oninput={(title) => databaseStore.renameEpic(epic.id, title)}
		/>
	{:else}
		<TextInput
			label={isStandalone ? m.archive_standalone_title() : m.archive_campaign_name()}
			value={record.title}
			oninput={(title) => update({ title })}
		/>
	{/if}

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
			helpHref="/guides/archive/general#difficulty"
			choices={difficultyChoices}
		/>
	{/if}

	{#if easierThan}
		<p class="text-sm text-amber-700 dark:text-amber-300">
			⚠ {m.archive_epic_easier({ difficulty: difficultyLabel(easierThan.difficulty) })}
		</p>
	{/if}

	<DateField
		label={m.archive_start_date()}
		value={toDateInput(record.startDate)}
		onchange={(v) => update({ startDate: fromDateInput(v) })}
		name="startDate"
		helpHref="/guides/archive/general#start-and-finish-date"
		clearable
	/>

	<DateField
		label={m.archive_finish_date()}
		value={toDateInput(record.finishDate)}
		onchange={(v) => update({ finishDate: fromDateInput(v) })}
		name="finishDate"
		helpHref="/guides/archive/general#start-and-finish-date"
		clearable
	/>

	<Checkbox
		label={m.archive_draft()}
		checked={record.draft}
		onChange={() => update({ draft: !record.draft })}
		helpHref="/guides/archive/general#draft-mode"
	/>

	{#if onEndingOnlyChange}
		<Checkbox
			label={m.archive_ending_only()}
			checked={record.endingOnly === true}
			onChange={() => onEndingOnlyChange(record.endingOnly !== true)}
			helpHref="/guides/archive/general#ending-only"
		/>
	{/if}

	{#if !isStandalone}
		<RadioButtons
			label={m.archive_display_in_profile()}
			selectedValue={record.displayInProfile}
			onChange={(displayInProfile) => update({ displayInProfile })}
			helpHref="/guides/archive/general#display-in-profile"
			choices={displayChoices}
		/>
	{/if}

	{#if mla}
		<div class="space-y-3">
			<SectionSeparator title={m.archive_mla_heading()} />
			<MlaSection recordId={record.id} {mla} />
		</div>
	{/if}

	{#if instructions || (standaloneChoices.length && onPick)}
		<div class="space-y-3">
			<SectionSeparator title={m.archive_standalone_mode()} />
			{#if instructions}
				<Checkbox
					label={m.archive_standalone_instructions_played()}
					checked={instructions.played}
					onChange={() => instructions.onChange(!instructions.played)}
					helpHref="/guides/archive/general#standalone-mode-instructions"
				/>
			{/if}
			{#if standaloneChoices.length && onPick}
				<StandaloneChoicesSection choices={standaloneChoices} {picks} {onPick} />
			{/if}
		</div>
	{/if}

	{#if sideStories}
		<div class="space-y-3">
			<SectionSeparator title={m.archive_side_story_title()} />
			<SideStoryPicker logs={sideStories.logs} onLogsChange={sideStories.onLogsChange} />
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

	<div class="space-y-3">
		<SectionSeparator title={m.archive_photo()} />
		<PhotoSection {record} />
	</div>

	<div class="space-y-3">
		<SectionSeparator title={m.archive_ultimatums_and_boons()} />
		<UltimatumsBoonsSection {record} {epic} />
	</div>
</div>
