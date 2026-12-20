<!--
@component
The Extra inputs of each side story picked on the General tab (`SideStoryPicker`): its resolution,
victory display and its own Extra choices.
-->
<script lang="ts">
	import { standaloneScenarios } from '@5argon/arkham-campaign-data';
	import { Dropdown } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import {
		RESERVED,
		replaceSection,
		standaloneDraftsFromLogs,
		standalonesToEntries,
		type LocalLog,
		type StandaloneEntry
	} from '$lib/campaign/records/recorded-state';
	import { choicesForStandalone } from '$lib/campaign/stats/scenario-extras';
	import type { InvestigatorRef } from '$lib/campaign/utils/investigators';
	import { resolutionLabel } from '$lib/campaign/utils/resolutions';
	import { rewardKindLabel } from '$lib/campaign/utils/scenario-reward';
	import { BLANK_OPTION } from './entry-helpers';
	import ExtraChoiceControl from './ExtraChoiceControl.svelte';
	import NumberField from './NumberField.svelte';

	interface Props {
		logs: LocalLog[];
		investigators: InvestigatorRef[];
		onLogsChange: (next: LocalLog[]) => void;
	}
	let { logs, investigators, onLogsChange }: Props = $props();

	const byId = new Map(standaloneScenarios().map((s) => [s.scenario, s]));
	const resolutionOptions = (id: string) => [
		BLANK_OPTION,
		...(byId.get(id)?.resolutions ?? []).map((r) => ({ value: r, label: resolutionLabel(r) }))
	];

	// Every stored row, picked or not, so an edit writes each back in its place.
	const rows = $derived(standaloneDraftsFromLogs(logs));
	const picked = $derived(
		rows.flatMap((st, i) => (st.standalone ? [{ st, i, key: `${i}:${st.standalone}` }] : []))
	);

	function update(i: number, patch: (e: StandaloneEntry) => StandaloneEntry) {
		const list = rows.map((e, j) => (j === i ? patch(e) : e));
		onLogsChange(replaceSection(logs, RESERVED.standalones, standalonesToEntries(list)));
	}
	function setChoice(i: number, choiceId: string, value: string) {
		update(i, (e) => {
			const choices = { ...e.choices, [choiceId]: value };
			if (!value) delete choices[choiceId];
			return { ...e, choices: Object.keys(choices).length ? choices : undefined };
		});
	}
</script>

<div class="border-primary-200 dark:border-primary-700 mt-6 border-t pt-4">
	<p class="mb-1 font-medium text-black dark:text-white">{m.archive_side_story_title()}</p>
	<p class="text-primary-500 mb-3 text-sm">{m.archive_side_story_extra_help()}</p>

	{#if picked.length}
		<div class="space-y-2">
			{#each picked as { st, i, key } (key)}
				<div
					class="border-primary-100 dark:border-primary-800 flex flex-col gap-3 rounded border p-2"
				>
					<p class="font-medium text-black dark:text-white">
						{byId.get(st.standalone)?.name ?? st.standalone}
					</p>
					<div class="flex flex-wrap items-end gap-3">
						<div class="w-40 shrink-0">
							<Dropdown
								label={m.archive_extra_resolution()}
								value={st.resolution ?? ''}
								options={resolutionOptions(st.standalone)}
								onchange={(v) => update(i, (e) => ({ ...e, resolution: v || undefined }))}
							/>
						</div>
						<div class="-mb-2 w-24 shrink-0">
							<NumberField
								label={rewardKindLabel(byId.get(st.standalone)?.victoryDisplay ?? true)}
								value={st.victoryDisplay ?? null}
								onCommit={(n) => update(i, (e) => ({ ...e, victoryDisplay: n ?? undefined }))}
							/>
						</div>
					</div>
					{#each choicesForStandalone(st.standalone) as choice (choice.id)}
						<ExtraChoiceControl
							{choice}
							{investigators}
							value={st.choices?.[choice.id] ?? ''}
							onChange={(v) => setChoice(i, choice.id, v)}
						/>
					{/each}
				</div>
			{/each}
		</div>
	{:else}
		<p class="text-primary-400 text-sm">{m.archive_side_story_extra_empty()}</p>
	{/if}
</div>
