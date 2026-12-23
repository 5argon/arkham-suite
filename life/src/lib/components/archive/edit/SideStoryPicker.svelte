<!--
@component
The side stories played somewhere inside the campaign, in order (what was played, not where). Their
resolution, victory display and choices are in the Extra tab (`SideStoryList`).
-->
<script lang="ts">
	import { standaloneScenarios } from '@5argon/arkham-campaign-data';
	import { Button, Dropdown, FaIconType } from '@5argon/arkham-life-ui';
	import { untrack } from 'svelte';
	import * as m from '$lib/paraglide/messages.js';
	import {
		RESERVED,
		replaceSection,
		standaloneDraftsFromLogs,
		standalonesToEntries,
		type LocalLog,
		type StandaloneEntry
	} from '$lib/campaign/records/recorded-state';

	interface Props {
		logs: LocalLog[];
		onLogsChange: (next: LocalLog[]) => void;
	}
	let { logs, onLogsChange }: Props = $props();

	const scenarios = standaloneScenarios();
	/** The scenarios that can be a side-story. A row holding one that can't be (The Labyrinths of
	 *  Lunacy) keeps it named, so that it can be removed. */
	const optionsFor = (current: string) => [
		{ value: '', label: m.archive_side_story_pick() },
		...scenarios
			.filter((s) => s.sideStory || s.scenario === current)
			.map((s) => ({ value: s.scenario, label: s.name }))
	];

	const rows = $derived(standaloneDraftsFromLogs(logs));

	// Row identities for keyed rendering: the stored rows are positional, and re-encoded on every edit.
	let nextRowId = 0;
	let rowIds = $state(untrack(() => rows.map(() => nextRowId++)));

	function write(list: StandaloneEntry[]) {
		onLogsChange(replaceSection(logs, RESERVED.standalones, standalonesToEntries(list)));
	}

	function add() {
		rowIds = [...rowIds, nextRowId++];
		write([...rows, { standalone: '' }]);
	}
	function remove(i: number) {
		rowIds = rowIds.filter((_, j) => j !== i);
		write(rows.filter((_, j) => j !== i));
	}
	// Another side story keeps nothing of the one it replaces.
	const pick = (i: number, standalone: string) =>
		write(rows.map((e, j) => (j === i ? { standalone } : e)));
</script>

<div>
	<p class="text-primary-500 mb-3 text-sm">{m.archive_side_story_help()}</p>

	{#if rows.length}
		<div class="space-y-2">
			{#each rows as st, i (rowIds[i] ?? `new-${i}`)}
				<div
					class="border-primary-100 dark:border-primary-800 flex flex-col gap-2 rounded border p-2"
				>
					<div class="flex items-end gap-3">
						<div class="min-w-0 flex-1">
							<Dropdown
								label={m.archive_side_story_scenario()}
								value={st.standalone}
								options={optionsFor(st.standalone)}
								onchange={(v) => pick(i, v)}
							/>
						</div>
						<Button
							label={m.archive_side_story_remove()}
							icon={FaIconType.Clear}
							hideLabel
							danger
							onClick={() => remove(i)}
						/>
					</div>
					{#if st.standalone}
						<p class="text-primary-400 text-xs italic">{m.archive_side_story_logs_hint()}</p>
					{/if}
				</div>
			{/each}
		</div>
	{:else}
		<p class="text-primary-400 text-sm">{m.archive_side_story_empty()}</p>
	{/if}

	<div class="mt-3">
		<Button label={m.archive_side_story_add()} icon={FaIconType.Add} onClick={add} />
	</div>
</div>
