<!-- @component The box of something the log checks for you: filled, with the log sheet's tick, when it holds; empty and muted when it doesn't. Sized to the text around it. -->
<script lang="ts">
	import { TICK_PATH, TICK_TRANSFORM, TICK_VIEWBOX } from '$lib/components/campaign/log-sheet/tick';

	let { checked }: { checked: boolean } = $props();
</script>

<svg
	viewBox="0 0 16 16"
	class={[
		'size-[1.1em] shrink-0',
		checked ? 'text-secondary-500' : 'text-primary-300 dark:text-primary-600'
	]}
	aria-hidden="true"
>
	<rect x="0.5" y="0.5" width="15" height="15" rx="3" fill="currentColor" />
	{#if checked}
		<svg x="2" y="2.5" width="12" height="11" viewBox={TICK_VIEWBOX} class="fill-primary-950">
			<g transform={TICK_TRANSFORM}><path d={TICK_PATH} /></g>
		</svg>
	{/if}
</svg>
