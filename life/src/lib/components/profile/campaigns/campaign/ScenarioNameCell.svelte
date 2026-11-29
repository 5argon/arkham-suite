<!-- @component A table cell with a scenario's encounter-set icon and name. -->
<script lang="ts">
	import { ScenarioSetIcon, UNREACHED, widgetTableCell } from '$lib/components/profile/_primitives';

	let {
		scenarioId,
		name,
		muted = false,
		faded = false
	}: {
		scenarioId: string;
		name: string;
		muted?: boolean;
		/** Fade the whole cell. */
		faded?: boolean;
	} = $props();
</script>

<td class="{widgetTableCell} whitespace-nowrap">
	<span class="flex items-center gap-1.5 {faded ? UNREACHED : ''}">
		<span class="text-primary-600 dark:text-primary-300 shrink-0" style="font-size:1.1rem">
			<ScenarioSetIcon {scenarioId} />
		</span>
		<span class={muted ? 'text-primary-600 dark:text-primary-300' : 'text-black dark:text-white'}
			>{name}</span
		>
	</span>
</td>
