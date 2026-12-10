<!-- @component A ● reached / ○ not reached list of story outcomes with optional ×counts; a note naming a scenario shows its icon when it has one. -->
<script lang="ts">
	export interface OutcomeItem {
		label: string;
		hit: boolean;
		/** Its plays, shown as ×N (opening them) when above 1. */
		tally?: Tally;
		/** A muted trailing note, e.g. the scenario. */
		note?: string;
		/** The scenario the note names, to draw its icon before it. */
		noteScenario?: string;
	}

	import type { Tally } from '$lib/campaign/utils/tally';
	import ScenarioSetIcon, { scenarioIconSet } from './ScenarioSetIcon.svelte';
	import TimesCount from './TimesCount.svelte';

	let { items, size = 'text-sm' }: { items: OutcomeItem[]; size?: string } = $props();
</script>

<div class="space-y-1">
	{#each items as it, i (i)}
		<div
			class="flex items-start gap-1.5 {size} {it.hit
				? 'text-black dark:text-white'
				: 'text-primary-400'}"
		>
			<span class="mt-px shrink-0">{it.hit ? '●' : '○'}</span>
			<span class="flex-1"
				>{it.label}{#if it.note}<span class="text-primary-400"
						><span class="mx-1">·</span
						>{#if it.noteScenario && scenarioIconSet(it.noteScenario)}<span
								class="mr-1 inline-block align-[-0.1em]"
								><ScenarioSetIcon scenarioId={it.noteScenario} /></span
							>{/if}{it.note}</span
					>{/if}</span
			>
			{#if it.hit && (it.tally?.total ?? 0) > 1}
				<span class="shrink-0 text-xs font-semibold"
					><TimesCount tally={it.tally} label={it.label} /></span
				>
			{/if}
		</div>
	{/each}
</div>
