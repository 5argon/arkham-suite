<!-- @component The switch between counting every solo play and true solo plays alone, at the top of each widget of a top page in the solo play view; flipping one flips them all. -->
<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import { soloScope } from './solo-scope.svelte';

	const choices = [
		{ trueSoloOnly: false, label: m.solo_scope_both() },
		{ trueSoloOnly: true, label: m.solo_scope_true() }
	];
</script>

<div class="flex justify-end">
	<div
		role="radiogroup"
		aria-label={m.solo_scope_label()}
		class="border-primary-300 dark:border-primary-600 flex overflow-hidden rounded-md border text-xs"
	>
		{#each choices as c (c.trueSoloOnly)}
			{@const selected = soloScope.trueSoloOnly === c.trueSoloOnly}
			<button
				type="button"
				role="radio"
				aria-checked={selected}
				class="cursor-pointer px-2.5 py-1 {selected
					? 'bg-primary-600 dark:bg-primary-200 text-white dark:text-black'
					: 'text-primary-600 dark:text-primary-300 hover:bg-primary-100 dark:hover:bg-primary-700'}"
				onclick={() => (soloScope.trueSoloOnly = c.trueSoloOnly)}>{c.label}</button
			>
		{/each}
	</div>
</div>
