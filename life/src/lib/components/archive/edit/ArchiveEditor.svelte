<!--
@component
The body of one tab of the Campaign Archive editor. The logs are seeded once from the record; the
page re-keys this component when the record is replaced (campaign change, restored autosave).
-->
<script module lang="ts">
	export type EditorTab = 'general' | 'decks' | 'logs' | 'achievements' | 'extra' | 'ending';
</script>

<script lang="ts">
	import { untrack } from 'svelte';
	import {
		findValidatorConflicts,
		standaloneSetup,
		type AchievementDef
	} from '@5argon/arkham-campaign-data';
	import * as m from '$lib/paraglide/messages.js';
	import { mlaSeason } from '@5argon/arkham-mla';
	import {
		bagOf,
		choiceChangesBag,
		hasStandaloneInstructions,
		pickEntries,
		playedWithInstructions,
		sameBag,
		standaloneBags,
		standaloneChoiceViews,
		standalonePicks,
		withInstructionsPlayed,
		type StandalonePicks
	} from '$lib/campaign/standalones/standalone-setup';
	import type { StandaloneSetup } from '@5argon/arkham-campaign-data';
	import { majorLeagueArkham } from '$lib/features';
	import { cardByCode, getAllCards } from '$lib/card-data';
	import { baseFamilyOf } from '$lib/campaign/records/campaign-family';
	import { loadCampaignLog } from '$lib/campaign/records/campaign-log-source';
	import {
		RESERVED,
		chaosBagEntries,
		entriesInSection,
		hydrate,
		isInterconnected,
		manualTickKey,
		recordedLogKeys,
		replaceSection,
		scenarioChoicesFromLogs,
		scenarioResolutionsFromLogs,
		toRecordedState,
		toSavePayload,
		withInterconnected,
		type LocalLog
	} from '$lib/campaign/records/recorded-state';
	import { playStoryCards } from '$lib/campaign/records/story-cards';
	import { investigatorCodesFromDecks } from '$lib/campaign/utils/investigators';
	import { databaseStore } from '$lib/database/database.svelte';
	import {
		isStandaloneRecord,
		numberedHands,
		resolvePlayerCount,
		type CampaignRecord,
		type Difficulty
	} from '$lib/database/document';
	import { investigatorsLeft } from '$lib/campaign/decks/deck-trauma-card';
	import { investigatorCampaignsOf } from '$lib/campaign/records/investigator-campaigns';
	import { activeUltimatums, orthodoxyRule } from '$lib/campaign/records/ultimatums-boons';
	import { recordUltimatumsBoons } from '$lib/campaign/epic/epic';
	import { playWon } from '$lib/campaign/outcomes/clear-status';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import { endingEntries, endingOfEntries } from '$lib/campaign/outcomes/ending-only';
	import AchievementsTab from './achievements/AchievementsTab.svelte';
	import EndingTab from './EndingTab.svelte';
	import ExtraTab from './ExtraTab.svelte';
	import GeneralTab from './GeneralTab.svelte';
	import EpicLogLines from './EpicLogLines.svelte';
	import { epicOf } from '$lib/database/document';
	import LogsTab from './LogsTab.svelte';
	import CampaignLogButton from '$lib/components/campaign/log-sheet/CampaignLogButton.svelte';
	import PlayersAndDecksTab from './PlayersAndDecksTab.svelte';
	import TdeLinkedLog from './TdeLinkedLog.svelte';
	import ValidationBanner from './ValidationBanner.svelte';

	let { record, tab }: { record: CampaignRecord; tab: EditorTab } = $props();

	const allCards = getAllCards();
	const standalone = $derived(isStandaloneRecord(record) ? record : null);
	const campaignLog = $derived(loadCampaignLog(record.campaignCode));
	const setup = $derived(
		standalone ? standaloneSetup(standalone.campaignCode, standalone.scenario) : undefined
	);
	/** An MLA round is played at its season's difficulty. */
	const mlaDifficulty = $derived(
		majorLeagueArkham && standalone?.majorLeagueArkham
			? mlaSeason(standalone.majorLeagueArkham.season)?.db.difficulty
			: undefined
	);
	const investigators = $derived(
		investigatorCodesFromDecks(
			record.decks.map((d) => ({
				investigatorCode: d.investigator.investigatorCode,
				versions: d.versions
			}))
		).map((code) => ({ code, name: cardByCode(code)?.name ?? code }))
	);

	let localLogs = $state<LocalLog[]>(untrack(() => hydrate(record.logs)));
	let linkedLogs = $state<LocalLog[]>(untrack(() => hydrate(record.linkedLog ?? [])));

	function setLogs(next: LocalLog[]) {
		localLogs = next;
		databaseStore.setRecordLogs(record.id, toSavePayload(next));
	}
	function setLinkedLogs(next: LocalLog[]) {
		linkedLogs = next;
		databaseStore.setRecordLinkedLogs(record.id, toSavePayload(next));
	}

	const recorded = $derived.by(() => {
		if (!campaignLog) return undefined;
		const state = toRecordedState(campaignLog, localLogs, {
			difficulty: record.difficulty,
			decks: record.decks,
			storyCards: playStoryCards(record.campaignCode, record.decks, localLogs),
			partySize:
				numberedHands(record.multiHanded, record.decks) ??
				resolvePlayerCount(record.playerCount, record.participants.length),
			investigatorCampaigns: investigatorCampaignsOf(
				campaignLog,
				record.decks.map((d) => d.investigator.investigatorCode)
			),
			investigators: investigatorsLeft(record.decks),
			ultimatums: databaseStore.doc
				? activeUltimatums(
						{
							ultimatums: recordUltimatumsBoons(databaseStore.doc, record).ultimatums,
							decks: record.decks
						},
						orthodoxyRule(databaseStore.doc.profileSettings)
					)
				: undefined
		});
		// The achievements of a won campaign read the ending as the profile does.
		const won = playWon(campaignLog, state, {
			scenarioChoices: scenarioChoicesFromLogs(localLogs),
			scenarioResolutions: scenarioResolutionsFromLogs(localLogs)
		});
		if (won !== undefined) state.won = won;
		return state;
	});
	const conflicts = $derived(
		campaignLog ? findValidatorConflicts(campaignLog, recordedLogKeys(localLogs)) : []
	);
	const manual = $derived(
		new Set(record.manualAchievements.map((a) => manualTickKey(a.achievementId, a.itemId)))
	);
	function toggleAchievement(def: AchievementDef, itemId: string | undefined, earned: boolean) {
		databaseStore.setManualAchievement(
			record.id,
			{
				family: def.family ?? campaignLog?.db.code ?? '',
				achievementId: def.id,
				itemId: itemId ?? null
			},
			earned
		);
	}

	const tdeFamily = $derived(campaignLog ? baseFamilyOf(campaignLog) : '');

	// ─── Ending only ─────────────────────────────────────────────────────────────
	/** On, the full log is kept aside and the Ending tab starts at the ending it reached; off, it
	 *  comes back. */
	function onEndingOnlyChange(on: boolean) {
		const key = on && campaignLog ? endingOfEntries(campaignLog, record.logs) : null;
		databaseStore.setRecordEndingOnly(
			record.id,
			on,
			key && campaignLog ? endingEntries(campaignLog, key) : []
		);
		localLogs = hydrate(record.logs);
		linkedLogs = hydrate(record.linkedLog ?? []);
	}
	function pickEnding(key: string | null) {
		if (!campaignLog) return;
		setLogs([
			...entriesInSection(localLogs, RESERVED.chaosBag),
			...hydrate(key ? endingEntries(campaignLog, key) : [])
		]);
	}

	// ─── Standalone Mode Instructions ────────────────────────────────────────────
	/** An MLA run is played with its round's bag, fixed. */
	const mlaRun = $derived(majorLeagueArkham && !!standalone?.majorLeagueArkham);
	/** The scenario's guide prints Standalone Mode Instructions, which a standalone may be played
	 *  with or not. An MLA run follows its own rules instead. */
	const hasInstructions = $derived(
		!!standalone &&
			!mlaRun &&
			hasStandaloneInstructions(standalone.campaignCode, standalone.scenario)
	);
	const withInstructions = $derived(playedWithInstructions(localLogs));
	/** The setup it was played with: none when it was played without its instructions. */
	const playedSetup = $derived(hasInstructions && !withInstructions ? undefined : setup);
	const picks = $derived(standalonePicks(localLogs));
	const choiceViews = $derived(
		standalone && playedSetup
			? standaloneChoiceViews(standalone.campaignCode, standalone.scenario)
			: []
	);
	/** A standalone's bags: its setup's with the picks, or its campaign's starting bags without one. */
	const bagsWith = (p: StandalonePicks, s: StandaloneSetup | undefined = playedSetup) =>
		(s ? standaloneBags(s, p) : campaignLog?.db.startingChaosBag) ?? null;

	/** Played with or without the instructions, the bag follows like it does a pick. Played with
	 *  them, the store settles the difficulty to their only one. */
	function setPlayedWithInstructions(played: boolean) {
		if (!standalone) return;
		let logs = withInstructionsPlayed(localLogs, standalone.scenario, played);
		const only = played && setup?.difficulties.length === 1 ? setup.difficulties[0] : null;
		const before = startingBags?.[record.difficulty];
		const after = bagsWith(standalonePicks(logs), played ? setup : undefined)?.[
			only ?? record.difficulty
		];
		const recorded = entriesInSection(localLogs, RESERVED.chaosBag);
		if (after && recorded.length) {
			if (sameBag(bagOf(recorded), before)) {
				logs = replaceSection(logs, RESERVED.chaosBag, chaosBagEntries(after));
			} else {
				bagAsk = after;
				bagAskText = played
					? m.archive_chaos_instructions_confirm()
					: m.archive_chaos_starting_confirm();
			}
		}
		setLogs(logs);
	}

	// ─── Chaos bag ───────────────────────────────────────────────────────────────
	const startingBags = $derived(
		standalone ? bagsWith(picks) : (campaignLog?.db.startingChaosBag ?? null)
	);
	const mlaBag = $derived(mlaRun ? (startingBags?.[record.difficulty] ?? null) : null);
	const setChaosBag = (next: LocalLog[]) =>
		setLogs(replaceSection(localLogs, RESERVED.chaosBag, next));
	function useStartingBag(difficulty: Difficulty) {
		const bag = startingBags?.[difficulty];
		if (bag) setChaosBag(chaosBagEntries(bag));
	}

	/** A pick that changes the instructions' bag changes the recorded bag too when it is fixed (an
	 *  MLA run) or still the bag they gave; a bag edited by hand asks first. */
	let bagAsk = $state<Record<string, number> | null>(null);
	let bagAskText = $state('');
	function setPick(id: string, value: string) {
		const next = { ...picks, [id]: value };
		let logs = replaceSection(localLogs, RESERVED.standaloneChoice, pickEntries(next));
		const view = choiceViews.find((v) => v.choice.id === id);
		const before = startingBags?.[record.difficulty];
		const after = bagsWith(next)?.[record.difficulty];
		const recorded = entriesInSection(localLogs, RESERVED.chaosBag);
		if (view && choiceChangesBag(view.choice) && after && recorded.length) {
			if (mlaBag || sameBag(bagOf(recorded), before)) {
				logs = replaceSection(logs, RESERVED.chaosBag, chaosBagEntries(after));
			} else {
				bagAsk = after;
				bagAskText = m.archive_chaos_pick_confirm();
			}
		}
		setLogs(logs);
	}
	function answerBag(yes: boolean) {
		if (yes && bagAsk) setChaosBag(chaosBagEntries(bagAsk));
		bagAsk = null;
	}

	/** A difficulty change asks before replacing the bag with the new starting bag. */
	let reseedAsk = $state<{ next: Difficulty; previous: Difficulty } | null>(null);
	function onDifficultyChange(next: Difficulty, previous: Difficulty) {
		if (startingBags?.[next]) reseedAsk = { next, previous };
	}
	function answerReseed(yes: boolean) {
		if (!reseedAsk) return;
		const { next, previous } = reseedAsk;
		reseedAsk = null;
		if (yes) useStartingBag(next);
		// An unrecorded bag only previews the starting bag; keep the one it was showing.
		else if (entriesInSection(localLogs, RESERVED.chaosBag).length === 0) useStartingBag(previous);
	}
</script>

{#if tab === 'general'}
	<GeneralTab
		{record}
		isStandalone={!!standalone}
		difficultyOptions={mlaDifficulty ? [mlaDifficulty] : playedSetup?.difficulties}
		showChaosBag={!!campaignLog}
		chaosBagFixed={!!mlaBag}
		instructions={hasInstructions
			? { played: withInstructions, onChange: setPlayedWithInstructions }
			: undefined}
		standaloneChoices={choiceViews}
		{picks}
		onPick={setPick}
		{startingBags}
		chaosBagEntries={entriesInSection(localLogs, RESERVED.chaosBag)}
		onChaosBagChange={setChaosBag}
		{onDifficultyChange}
		onEndingOnlyChange={!standalone && campaignLog ? onEndingOnlyChange : undefined}
		sideStories={!standalone && campaignLog && !record.endingOnly
			? { logs: localLogs, onLogsChange: setLogs }
			: undefined}
	/>
{:else if tab === 'decks'}
	<PlayersAndDecksTab
		{record}
		isStandalone={!!standalone}
		story={campaignLog && !standalone && !record.endingOnly
			? { campaignCode: record.campaignCode, logs: localLogs, onChange: setLogs }
			: undefined}
	/>
{:else if !campaignLog}
	<!-- The page offers no other tab without a campaign log. -->
{:else if tab === 'logs'}
	<!-- Wide, the log button floats beside the log in the space on the right, staying in view. -->
	<div class="lg:flex lg:items-start lg:gap-8">
		{#if !standalone}
			<CampaignLogButton
				{record}
				class="mt-3 lg:sticky lg:top-[calc(var(--header-height)+1rem)] lg:order-last"
			/>
		{/if}
		<div class="min-w-0 lg:flex-1">
			{#if conflicts.length}
				<div class="mt-3 max-w-xl">
					<ValidationBanner log={campaignLog} {conflicts} />
				</div>
			{/if}
			{#if standalone}
				<p class="text-primary-500 mt-3 mb-1 text-sm">{m.archive_standalone_logs_hint()}</p>
			{:else if databaseStore.doc && epicOf(databaseStore.doc, record.id)}
				<EpicLogLines {record} />
			{/if}
			<LogsTab
				log={campaignLog}
				cards={allCards}
				{investigators}
				{localLogs}
				onlyScenario={standalone?.scenario}
				decks={record.decks}
				onLogsChange={setLogs}
			/>
			{#if (tdeFamily === 'tdea' || tdeFamily === 'tdeb') && !standalone}
				<TdeLinkedLog
					family={tdeFamily}
					interconnected={isInterconnected(localLogs)}
					{linkedLogs}
					onInterconnectedChange={(on) => setLogs(withInterconnected(localLogs, on))}
					onLinkedChange={setLinkedLogs}
				/>
			{/if}
		</div>
	</div>
{:else if tab === 'ending'}
	<EndingTab log={campaignLog} {localLogs} onPick={pickEnding} />
{:else if tab === 'achievements' && recorded}
	<AchievementsTab
		log={campaignLog}
		{recorded}
		{manual}
		trackers={record.achievementTrackers ?? {}}
		onToggle={toggleAchievement}
		onTracker={(id, value) => databaseStore.setAchievementTracker(record.id, id, value)}
	/>
{:else if tab === 'extra'}
	<ExtraTab
		log={campaignLog}
		{localLogs}
		{investigators}
		onlyScenario={standalone?.scenario}
		onLogsChange={setLogs}
	/>
{/if}

<ConfirmModal
	isOpen={reseedAsk !== null}
	title={m.archive_chaos_bag()}
	confirmLabel={m.archive_chaos_reinit()}
	onConfirm={() => answerReseed(true)}
	onCancel={() => answerReseed(false)}
>
	{m.archive_chaos_reinit_confirm()}
</ConfirmModal>

<ConfirmModal
	isOpen={bagAsk !== null}
	title={m.archive_chaos_bag()}
	confirmLabel={m.archive_chaos_reinit()}
	onConfirm={() => answerBag(true)}
	onCancel={() => answerBag(false)}
>
	{bagAskText}
</ConfirmModal>
