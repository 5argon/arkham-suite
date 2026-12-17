<!--
@component
The Logs tab: every campaign-data log section, grouped under the sheet's header sections. The chaos
bag is in the General tab.
-->
<script lang="ts">
	import type { Card } from '@5argon/arkham-kohaku';
	import * as m from '$lib/paraglide/messages.js';
	import type { CampaignLog } from '$lib/campaign/records/campaign-log-source';
	import { sectionTitle, visibleSections } from '$lib/campaign/records/campaign-log-source';
	import type { LogSectionDef, ResolvedLogEntry } from '@5argon/arkham-campaign-data';
	import { standaloneScenarios } from '@5argon/arkham-campaign-data';
	import {
		entriesInSection,
		replaceSection,
		standalonesFromLogs,
		type LocalLog
	} from '$lib/campaign/records/recorded-state';
	import { standaloneResolvedEntries } from '$lib/campaign/outcomes/standalone-logs';
	import type { InvestigatorRef } from '$lib/campaign/utils/investigators';
	import { SectionSeparator } from '@5argon/arkham-life-ui';
	import { resolveTasks, withTask } from '$lib/campaign/campaigns/tdc-task';
	import { timeLetters, withTimeLetter } from '$lib/campaign/campaigns/tsk/time-track';
	import { baseFamilyOf } from '$lib/campaign/records/campaign-family';
	import type { DeckRecord } from '$lib/database/document';
	import SectionDispatch from './sections/SectionDispatch.svelte';
	import CampaignQuirksLink, { quirksSection } from './CampaignQuirksLink.svelte';
	import EarnedStoryCards from './EarnedStoryCards.svelte';

	interface Props {
		log: CampaignLog;
		cards: Card[];
		investigators: InvestigatorRef[];
		localLogs: LocalLog[];
		/** Standalone archive: only the sections holding this scenario's entries. */
		onlyScenario?: string;
		/** The record's decks, for what they tell (TDC's tasks) and their Earned Story
		 *  Assets/Weaknesses boxes. */
		decks?: DeckRecord[];
		/** The record's kohaku campaign code, for the story cards its boxes offer. */
		campaignCode?: string;
		onLogsChange: (next: LocalLog[]) => void;
	}

	let {
		log,
		cards,
		investigators,
		localLogs,
		onlyScenario,
		decks = [],
		campaignCode,
		onLogsChange
	}: Props = $props();

	const allSections = $derived(visibleSections(log));
	const scenarioSectionIds = $derived.by(() => {
		if (!onlyScenario) return null;
		const ids = new Set<string>();
		for (const e of log.db.entries) if (e.scenario === onlyScenario) ids.add(e.section);
		return ids;
	});
	// Headers pass the scenario filter so their grouping survives.
	const sections = $derived(
		scenarioSectionIds
			? allSections.filter((s) => s.type === 'header' || scenarioSectionIds!.has(s.id))
			: allSections
	);

	// A `header` section (EotE's "The Ice and Death") titles the sections after it; a `major` section
	// (EotE's Expedition Team) starts its own top-level group even when it trails a header.
	interface SectionGroup {
		key: string;
		header: LogSectionDef | null;
		sections: LogSectionDef[];
	}
	const groups = $derived.by((): SectionGroup[] => {
		const out: SectionGroup[] = [];
		let current: SectionGroup = { key: '__top', header: null, sections: [] };
		out.push(current);
		for (const s of sections) {
			if (s.type === 'header') {
				current = { key: s.id, header: s, sections: [] };
				out.push(current);
			} else if (s.major) {
				current = { key: s.id, header: null, sections: [s] };
				out.push(current);
			} else {
				current.sections.push(s);
			}
		}
		return out.filter((g) => g.sections.length > 0);
	});

	const tasks = $derived(resolveTasks(log, decks, localLogs));
	const letters = $derived(baseFamilyOf(log) === 'tskc' ? timeLetters(localLogs) : []);

	function handleSectionChange(sectionId: string, next: LocalLog[]) {
		onLogsChange(replaceSection(localLogs, sectionId, next));
	}

	// Side stories recorded in the Extra tab offer their own entries in the matching section, so they
	// join the ordered log like any stop on the route.
	const standaloneMeta = new Map(standaloneScenarios().map((s) => [s.scenario, s]));
	const standaloneExtra = $derived.by(() => {
		const entriesBySection = new Map<string, ResolvedLogEntry[]>();
		const sourceByKey = new Map<string, string>();
		for (const st of standalonesFromLogs(localLogs)) {
			const meta = standaloneMeta.get(st.standalone);
			if (!meta) continue;
			for (const e of standaloneResolvedEntries(meta.code, st.standalone)) {
				const arr = entriesBySection.get(e.def.section) ?? [];
				if (!arr.some((x) => x.key === e.key)) arr.push(e);
				entriesBySection.set(e.def.section, arr);
				sourceByKey.set(e.key, meta.name);
			}
		}
		return { entriesBySection, sourceByKey };
	});
</script>

<div class="mt-2 max-w-xl space-y-4">
	{#if quirksSection(log)}
		<div class="flex justify-end">
			<CampaignQuirksLink {log} />
		</div>
	{/if}
	{#if sections.length === 0}
		<p class="text-primary-400 dark:text-primary-500 text-sm">{m.archive_logs_no_data()}</p>
	{:else}
		{#each groups as group (group.key)}
			<!-- A header (Missing Persons, Ice and Death) heads its sections, which sit under it as inner
			     headings. -->
			{#if group.header}
				<SectionSeparator title={sectionTitle(log, group.header.id)} />
			{/if}
			<div class="space-y-4">
				{#each group.sections as section (section.id)}
					<SectionDispatch
						{log}
						{section}
						{cards}
						{investigators}
						standalone={!!onlyScenario}
						{tasks}
						onTaskChange={(inv, task) => onLogsChange(withTask(localLogs, inv, task))}
						timeLetters={letters}
						onTimeLetterChange={(letter, spot) =>
							onLogsChange(withTimeLetter(localLogs, letter, spot))}
						group={group.header ? sectionTitle(log, group.header.id) : undefined}
						entries={entriesInSection(localLogs, section.id)}
						extraEntries={standaloneExtra.entriesBySection.get(section.id) ?? []}
						extraSource={standaloneExtra.sourceByKey}
						onChange={(next) => handleSectionChange(section.id, next)}
					/>
				{/each}
			</div>
		{/each}
	{/if}
	{#if !onlyScenario && campaignCode && decks.length}
		<EarnedStoryCards {campaignCode} {decks} {cards} {localLogs} {onLogsChange} />
	{/if}
</div>
