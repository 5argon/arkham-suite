<!-- @component A table cell with a scenario's encounter-set icon and name, and an optional small line under the name; a scenario without an icon (an interlude) shows its name alone. -->
<script lang="ts">
	import { ScenarioSetIcon, UNREACHED, widgetTableCell } from '$lib/components/profile/_primitives';
	import { scenarioIconSet } from '$lib/components/profile/_primitives/ScenarioSetIcon.svelte';

	let {
		scenarioId,
		name,
		muted = false,
		faded = false,
		sub = null
	}: {
		scenarioId: string;
		name: string;
		muted?: boolean;
		/** Fade the whole cell. */
		faded?: boolean;
		/** A small line under the name. */
		sub?: string | null;
	} = $props();
</script>

<td class="{widgetTableCell} whitespace-nowrap">
	<span class="flex items-center gap-1.5 {faded ? UNREACHED : ''}">
		{#if scenarioIconSet(scenarioId)}
			<!-- The icon is taller than a line: the negative margin keeps the row at one line so the
				 name stays level with the other cells. -->
			<span
				class="text-primary-600 dark:text-primary-300 -my-1 shrink-0 leading-none"
				style="font-size:1.1rem"
			>
				<ScenarioSetIcon {scenarioId} />
			</span>
		{/if}
		<span class="flex flex-col">
			<span class={muted ? 'text-primary-600 dark:text-primary-300' : 'text-black dark:text-white'}
				>{name}</span
			>
			{#if sub}<span class="text-primary-500 dark:text-primary-300 text-xs leading-tight"
					>{sub}</span
				>{/if}
		</span>
	</span>
</td>
