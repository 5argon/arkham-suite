<!--
@component
A campaign-wide `count` section (Yig's Fury, Time Passed, Doubt, …): one entry keyed by the
section id. Sitting at a zero minimum records nothing. A count the log prints as boxes (Doubt,
Conviction) shows them to tick too; The Scarlet Keys' Time Passed shows the log's calendar, and
under it the spot each letter (Θ, ψ, δ) was written under, once its note is recorded.
-->
<script lang="ts">
	import { Stepper } from '@5argon/arkham-life-ui';
	import { firstNumber, makeEntry } from '$lib/campaign/records/recorded-state';
	import { sectionTitle } from '$lib/campaign/records/campaign-log-source';
	import { baseFamilyOf } from '$lib/campaign/records/campaign-family';
	import { printedCountBoxes } from '$lib/campaign/campaigns/count-boxes';
	import * as m from '$lib/paraglide/messages.js';
	import CountBoxes from './CountBoxes.svelte';
	import TimePassedCalendar from './TimePassedCalendar.svelte';
	import { TIME_TRACK_SPOTS, type TimeLetter } from '$lib/campaign/campaigns/tsk/time-track';
	import type { SectionProps } from './types';

	interface Props extends SectionProps {
		/** The Scarlet Keys' Time Passed letters, from the whole log. */
		timeLetters?: TimeLetter[];
		/** Writes a letter under a spot (0 takes it off). */
		onTimeLetterChange?: (letter: string, spot: number) => void;
	}
	let { log, section, entries, onChange, timeLetters = [], onTimeLetterChange }: Props = $props();

	const min = $derived(section.min ?? 0);
	const value = $derived(entries[0] ? (firstNumber(entries[0].args) ?? min) : min);
	const family = $derived(baseFamilyOf(log));
	const timeCalendar = $derived(family === 'tskc' && section.id === 'time');
	const boxes = $derived(printedCountBoxes(family, section.id));
	const title = $derived(sectionTitle(log, section.id));
	/** A letter is offered once its note is recorded, or when a spot is already kept for it. */
	const letters = $derived(timeLetters.filter((l) => l.noted || l.spot !== undefined));
	const written = $derived.by(() => {
		const out = new Map<number, string[]>();
		for (const { letter, spot } of letters) {
			if (spot === undefined) continue;
			const at = Math.min(spot, TIME_TRACK_SPOTS);
			out.set(at, [...(out.get(at) ?? []), letter]);
		}
		return out;
	});

	function commit(v: number) {
		onChange(
			v === 0 && min === 0
				? []
				: [makeEntry(section.id, section.id, [{ type: 'number', value: String(v) }])]
		);
	}
</script>

<div class="space-y-3">
	<div class="flex flex-wrap items-center gap-x-3 gap-y-2">
		<!-- A cap such as Doubt's 9 is a limit, not a goal, so it isn't shown. -->
		<Stepper label={title} {value} {min} max={section.max} hideMax onChange={commit} />
		{#if boxes}
			<CountBoxes
				{value}
				{boxes}
				mark="tick"
				label={(n) => m.archive_count_set({ name: title, n })}
				onChange={commit}
			/>
		{/if}
	</div>
	{#if timeCalendar}
		<TimePassedCalendar {value} {written} onChange={commit} />
		{#if letters.length && onTimeLetterChange}
			<div class="flex flex-wrap gap-x-6 gap-y-2">
				{#each letters as l (l.letter)}
					<div class="flex items-center gap-2">
						<span class="text-secondary-700 dark:text-secondary-300 w-4 text-lg italic"
							>{l.letter}</span
						>
						<span class="text-primary-600 dark:text-primary-300 text-xs tracking-wide uppercase"
							>{m.archive_time_letter_spot()}</span
						>
						<Stepper
							small
							label={m.archive_time_letter_label({ letter: l.letter })}
							value={l.spot ?? 0}
							min={0}
							max={TIME_TRACK_SPOTS}
							hideMax
							onChange={(spot) => onTimeLetterChange(l.letter, spot)}
						/>
					</div>
				{/each}
			</div>
		{/if}
	{/if}
</div>
