<!--
@component
A campaign-wide `count` section (Yig's Fury, Time Passed, Doubt, …): one entry keyed by the
section id. Sitting at a zero minimum records nothing. A count the log prints as boxes (Doubt,
Conviction) shows them to tick too; The Scarlet Keys' Time Passed shows the log's calendar.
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
	import type { SectionProps } from './types';

	let { log, section, entries, onChange }: SectionProps = $props();

	const min = $derived(section.min ?? 0);
	const value = $derived(entries[0] ? (firstNumber(entries[0].args) ?? min) : min);
	const family = $derived(baseFamilyOf(log));
	const timeCalendar = $derived(family === 'tskc' && section.id === 'time');
	const boxes = $derived(printedCountBoxes(family, section.id));
	const title = $derived(sectionTitle(log, section.id));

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
		<TimePassedCalendar {value} onChange={commit} />
	{/if}
</div>
