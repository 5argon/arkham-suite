<!--
@component
An `investigatorCount` section (TDC Task Progress, FHV curse count): one counter per investigator,
keyed `"<section>.<investigatorCode>"`. The counters belong to investigators, so without decks it
points to Players & Decks instead. TDC's task progress also asks each investigator's task, as the
log's TASK/TASK PROGRESS does, and shows the log's row of progress boxes.
-->
<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import { firstNumber, makeEntry, type LocalLog } from '$lib/campaign/records/recorded-state';
	import { CardSquare, Dropdown, Stepper } from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';
	import {
		TASK_PROGRESS_BOXES,
		taskCards,
		type ResolvedTask
	} from '$lib/campaign/campaigns/tdc-task';
	import { canonInvestigator } from '$lib/campaign/decks/card-identity';
	import { baseFamilyOf } from '$lib/campaign/records/campaign-family';
	import CountBoxes from './CountBoxes.svelte';
	import type { RosterSectionProps } from './types';

	interface Props extends RosterSectionProps {
		/** TDC's tasks, picked or worked out, by canonical investigator. */
		tasks?: ReadonlyMap<string, ResolvedTask>;
		/** Sets an investigator's TDC task (null clears it). */
		onTaskChange?: (investigator: string, task: string | null) => void;
	}
	let {
		log,
		section,
		entries,
		investigators,
		tasks = new Map(),
		onChange,
		onTaskChange
	}: Props = $props();

	const min = $derived(section.min ?? 0);
	const max = $derived(section.max);
	const asksTask = $derived(baseFamilyOf(log) === 'tdc' && section.id === 'task_progress');
	const taskOptions = $derived([
		{ value: '', label: `— ${m.archive_task_label()} —` },
		...taskCards(log).map((code) => ({ value: code, label: cardByCode(code)?.name ?? code }))
	]);

	const key = (code: string) => `${section.id}.${code}`;
	function count(code: string): number {
		const e = entries.find((x) => x.key === key(code));
		return (e && firstNumber(e.args)) || min;
	}
	function set(code: string, v: number) {
		const next: LocalLog[] = [];
		for (const s of investigators) {
			const n = s.code === code ? Math.max(min, Math.min(max ?? Infinity, v)) : count(s.code);
			if (n > 0)
				next.push(makeEntry(section.id, key(s.code), [{ type: 'number', value: String(n) }]));
		}
		onChange(next);
	}
</script>

{#if investigators.length === 0}
	<p class="text-primary-400 dark:text-primary-500 text-sm">
		{m.archive_counter_no_investigators({ tab: m.archive_tab_players_and_decks() })}
	</p>
{:else}
	<div class="flex flex-col gap-3">
		{#each investigators as inv (inv.code)}
			{@const card = cardByCode(inv.code)}
			{@const resolved = asksTask ? tasks.get(canonInvestigator(inv.code)) : undefined}
			<div class="flex flex-wrap items-center gap-x-3 gap-y-1.5">
				<span class="flex w-48 shrink-0 items-center gap-2">
					{#if card}<CardSquare {card} small />{/if}
					<span class="min-w-0 truncate text-sm text-black dark:text-white">{inv.name}</span>
				</span>
				{#if asksTask}
					<div class="w-56">
						<Dropdown
							label={m.archive_task_label()}
							hideLabel
							options={taskOptions}
							value={resolved?.from === 'picked' ? resolved.task : ''}
							onchange={(v) => onTaskChange?.(inv.code, v || null)}
						/>
						{#if resolved && resolved.from !== 'picked'}
							{@const name = cardByCode(resolved.task)?.name ?? resolved.task}
							<p class="text-primary-500 mt-0.5 text-xs">
								{resolved.from === 'deck'
									? m.archive_task_from_deck({ task: name })
									: m.archive_task_leftover({ task: name })}
							</p>
						{/if}
					</div>
				{/if}
				<Stepper
					label={inv.name}
					value={count(inv.code)}
					{min}
					{max}
					hideMax
					onChange={(v) => set(inv.code, v)}
				/>
				{#if asksTask}
					<CountBoxes
						value={count(inv.code)}
						boxes={TASK_PROGRESS_BOXES}
						mark="tick"
						label={(n) => m.archive_task_progress_set({ name: inv.name, n })}
						onChange={(v) => set(inv.code, v)}
					/>
				{/if}
			</div>
		{/each}
	</div>
{/if}
