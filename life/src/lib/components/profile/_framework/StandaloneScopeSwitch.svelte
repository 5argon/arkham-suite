<!-- @component The switch between counting every play of a standalone and Standalone Mode plays alone, at the top of each standalone widget; flipping one flips them all. -->
<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import { standaloneScope } from './standalone-scope.svelte';

	const choices = [
		{ modeOnly: false, label: m.standalones_scope_both() },
		{ modeOnly: true, label: m.standalones_scope_mode() }
	];
</script>

<div class="mb-3 flex justify-end">
	<div
		role="radiogroup"
		aria-label={m.standalones_scope_label()}
		class="border-primary-300 dark:border-primary-600 flex overflow-hidden rounded-md border text-xs"
	>
		{#each choices as c (c.modeOnly)}
			{@const selected = standaloneScope.modeOnly === c.modeOnly}
			<button
				type="button"
				role="radio"
				aria-checked={selected}
				class="cursor-pointer px-2.5 py-1 {selected
					? 'bg-primary-600 dark:bg-primary-200 text-white dark:text-black'
					: 'text-primary-600 dark:text-primary-300 hover:bg-primary-100 dark:hover:bg-primary-700'}"
				onclick={() => (standaloneScope.modeOnly = c.modeOnly)}>{c.label}</button
			>
		{/each}
	</div>
</div>
