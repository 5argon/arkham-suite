<!--
@component
The Feast of Hemlock Vale's Day / Time card, as the log prints it: Day and Night across, the three
days down. The log keeps only the time it is now, and every box up to it is ticked. Clicking a box
makes it now; clicking the time it is now takes it back one.
-->
<script lang="ts">
	import { sectionEntries } from '@5argon/arkham-campaign-data';
	import { Day, Night } from '@5argon/arkham-icon';
	import { FaIcon, FaIconType } from '@5argon/arkham-life-ui';
	import { makeEntry } from '$lib/campaign/records/recorded-state';
	import type { SectionProps } from './types';

	let { log, section, entries, onChange }: SectionProps = $props();

	/** Day 1, Night 1, Day 2, … in the log's order. */
	const times = $derived(sectionEntries(log, section.id));
	const now = $derived(times.findIndex((t) => entries.some((e) => e.key === t.key)));
	const days = $derived(Array.from({ length: Math.ceil(times.length / 2) }, (_, d) => d + 1));

	/** "Night 2 ([night])" reads "Night 2". */
	const name = (i: number) => times[i].en.text.replace(/\s*\(\[\w+\]\)/, '');

	function set(i: number) {
		const to = i === now ? i - 1 : i;
		onChange(to < 0 ? [] : [makeEntry(section.id, times[to].key)]);
	}
</script>

<div class="flex items-center gap-4">
	<div class="inline-grid grid-cols-[auto_auto_auto] items-center gap-x-1 gap-y-1">
		<span></span>
		<span
			class="text-primary-700 dark:text-primary-200 flex justify-center text-xl"
			aria-hidden="true"><Day /></span
		>
		<span
			class="text-primary-700 dark:text-primary-200 flex justify-center text-xl"
			aria-hidden="true"><Night /></span
		>
		{#each days as day (day)}
			<span class="text-primary-600 dark:text-primary-300 pr-1 text-xs">{day})</span>
			{#each [day * 2 - 2, day * 2 - 1].filter((i) => i < times.length) as i (i)}
				{@const marked = i <= now}
				<button
					type="button"
					aria-label={name(i)}
					aria-pressed={marked}
					class={[
						'border-primary-500 dark:border-primary-400 flex h-8 w-12 cursor-pointer items-center justify-center border',
						marked
							? 'bg-secondary-500/15 hover:bg-secondary-500/25'
							: 'hover:bg-primary-200/60 dark:hover:bg-primary-700/50'
					]}
					onclick={() => set(i)}
				>
					{#if marked}
						<span class="text-secondary-700 dark:text-secondary-300 text-sm" aria-hidden="true">
							<FaIcon icon={FaIconType.Check} />
						</span>
					{/if}
				</button>
			{/each}
		{/each}
	</div>
	{#if now >= 0}
		<span class="text-lg text-black dark:text-white">{name(now)}</span>
	{/if}
</div>
