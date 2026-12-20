<!--
@component
An FHV `relationship` section (one per villager): a 0..max relationship level, stored under the
bare section id, plus that villager's own notes. The level is set by the stepper or by the card's
printed boxes beside it. A note the guide keeps a tally on ("the plan is underway") has a stepper
under it once ticked.
-->
<script lang="ts">
	import { Checkbox, Stepper } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { itemLabel, portraitUrl } from '$lib/campaign/records/campaign-log-source';
	import { firstNumber, makeEntry, type LocalLog } from '$lib/campaign/records/recorded-state';
	import { capitalizeFirst } from '$lib/campaign/utils/entry-text';
	import { toggleEntry, visibleEntries } from '../entry-helpers';
	import FallbackImage from '../FallbackImage.svelte';
	import { relationshipBoxes } from '$lib/campaign/campaigns/fhv-relationship';
	import CountBoxes from './CountBoxes.svelte';
	import type { SectionProps } from './types';

	let { log, section, entries, onChange }: SectionProps = $props();

	const notes = $derived(visibleEntries(log, section.id));
	const min = $derived(section.min ?? 0);
	const max = $derived(section.max ?? 0);

	const levelEntry = $derived(entries.find((e) => e.key === section.id));
	const noteEntries = $derived(entries.filter((e) => e.key !== section.id));
	const recorded = $derived(new Set(noteEntries.map((e) => e.key)));
	const level = $derived((levelEntry && firstNumber(levelEntry.args)) ?? min);

	function commit(nextLevel: number, nextNotes: LocalLog[]) {
		const clamped = Math.max(min, Math.min(max, nextLevel));
		const levelSlice =
			clamped > 0
				? [makeEntry(section.id, section.id, [{ type: 'number', value: String(clamped) }])]
				: [];
		onChange([...levelSlice, ...nextNotes]);
	}

	/** A note `<key>_count` is the tally the guide marks beside note `<key>` ("the plan is underway"):
	 *  it sits under that note, not in the list. */
	const tallyFor = $derived(
		new Map(
			notes
				.filter((n) => n.def.param?.type === 'count')
				.map((n) => [n.key.replace(/_count$/, ''), n.key] as const)
				.filter(([key, tally]) => key !== tally && notes.some((n) => n.key === key))
		)
	);
	const tallies = $derived(new Set(tallyFor.values()));
	const rows = $derived(notes.filter((n) => !tallies.has(n.key)));
	const countOf = (key: string) =>
		firstNumber(noteEntries.find((e) => e.key === key)?.args ?? []) ?? 0;

	/** The notes with `entry` where the first of `keys` was, so they keep their order, and without
	 *  the rest of `keys`. */
	function replace(keys: string[], entry: LocalLog | null): LocalLog[] {
		const at = noteEntries.findIndex((e) => keys.includes(e.key));
		const rest = noteEntries.filter((e) => !keys.includes(e.key));
		if (!entry) return rest;
		const i = at < 0 ? rest.length : at;
		return [...rest.slice(0, i), entry, ...rest.slice(i)];
	}

	function toggle(key: string, tally: string | undefined, on: boolean) {
		if (!tally) commit(level, toggleEntry(noteEntries, section.id, key));
		else commit(level, replace([key, tally], on ? null : makeEntry(section.id, key)));
	}

	/** As in the guide, the first tally takes the place of the bare note; back at 0 the bare note
	 *  returns. */
	function setTally(key: string, tally: string, n: number) {
		const entry =
			n > 0
				? makeEntry(section.id, tally, [{ type: 'number', value: String(n) }])
				: makeEntry(section.id, key);
		commit(level, replace([key, tally], entry));
	}
</script>

<div class="flex gap-3">
	<FallbackImage
		src={portraitUrl(log.db.code, section.id)}
		alt={itemLabel(log, section.id)}
		class="border-primary-200 dark:border-primary-700 aspect-7/10 w-24 shrink-0 self-start rounded border object-cover"
	/>
	<div class="flex-1 space-y-3">
		<div class="flex flex-wrap items-center gap-x-3 gap-y-2">
			<span class="text-primary-600 dark:text-primary-300 text-xs tracking-wide uppercase"
				>{m.archive_relationship_level()}</span
			>
			<Stepper
				label={m.archive_relationship_level()}
				value={level}
				{min}
				max={max || undefined}
				hideMax
				onChange={(v) => commit(v, noteEntries)}
			/>
			<CountBoxes
				value={level}
				boxes={relationshipBoxes(section.id)}
				{max}
				mark="heart"
				label={(n) => m.archive_relationship_set({ n })}
				onChange={(v) => commit(v, noteEntries)}
			/>
		</div>

		{#if notes.length}
			<div class="flex flex-col gap-1.5">
				{#each rows as note (note.key)}
					{@const tally = tallyFor.get(note.key)}
					{@const on = recorded.has(note.key) || (tally !== undefined && recorded.has(tally))}
					<Checkbox
						label={capitalizeFirst(note.en.text)}
						checked={on}
						onChange={() => toggle(note.key, tally, on)}
					/>
					{#if tally && on}
						<div class="ml-9 flex items-center gap-3">
							<span class="text-primary-600 dark:text-primary-300 text-xs tracking-wide uppercase"
								>{m.archive_tally_marks()}</span
							>
							<Stepper
								small
								hideMax
								label={m.archive_tally_marks()}
								value={countOf(tally)}
								onChange={(n) => setTally(note.key, tally, n)}
							/>
						</div>
					{/if}
				{/each}
			</div>
		{/if}
	</div>
</div>
