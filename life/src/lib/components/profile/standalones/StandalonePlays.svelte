<!-- @component Every play of a standalone scenario as its Calendar rows, newest first: when, inside which campaign or in Standalone Mode, who played, at which difficulty and how it ended. -->
<script lang="ts">
	import type { StandaloneArchiveStat } from '$lib/campaign/outcomes/standalone-archives';
	import * as m from '$lib/paraglide/messages.js';
	import StandaloneCalendar from './StandaloneCalendar.svelte';

	let { stat }: { stat: StandaloneArchiveStat | null } = $props();
</script>

<StandaloneCalendar
	stats={stat ? [stat] : []}
	scenarioShown={false}
	modalTitle={m.widget_standalone_plays()}
/>
