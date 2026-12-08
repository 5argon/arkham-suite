<!--
@component
An FHV `relationship` section (one per villager): a 0..max relationship level, stored under the
bare section id, plus that villager's own notes. The level is set by the stepper or by the card's
printed boxes beside it.
-->
<script lang="ts">
	import { Checkbox, Stepper } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { itemLabel, portraitUrl } from '$lib/campaign/records/campaign-log-source';
	import { firstNumber, makeEntry, type LocalLog } from '$lib/campaign/records/recorded-state';
	import { toggleEntry, visibleEntries } from '../entry-helpers';
	import EntryText from '../EntryText.svelte';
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
				{#each notes as note (note.key)}
					<Checkbox
						label={note.en.text}
						checked={recorded.has(note.key)}
						onChange={() => commit(level, toggleEntry(noteEntries, section.id, note.key))}
					/>
					{#if recorded.has(note.key)}
						<EntryText class="text-primary-500 ml-6 text-xs" en={note.en} />
					{/if}
				{/each}
			</div>
		{/if}
	</div>
</div>
