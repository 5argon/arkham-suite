<!--
@component
One filter facet: a titled row of checkboxes. With `optionMark`, each option shows that instead of
its label, which screen readers still read.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Checkbox } from '@5argon/arkham-life-ui';

	interface Props {
		title: string;
		options: { value: string; label: string }[];
		selected: Set<string>;
		onToggle: (value: string) => void;
		/** Drawn for each option (by its value) in place of its label. */
		optionMark?: Snippet<[string]>;
	}
	let { title, options, selected, onToggle, optionMark }: Props = $props();
</script>

<section>
	<h3 class="text-primary-800 dark:text-primary-200 mb-1 text-sm font-semibold">{title}</h3>
	<div class="flex flex-wrap gap-2">
		{#each options as o (o.value)}
			<Checkbox
				label={o.label}
				checked={selected.has(o.value)}
				onChange={() => onToggle(o.value)}
				hideLabel={!!optionMark}
			>
				{#snippet mark()}{@render optionMark?.(o.value)}{/snippet}
			</Checkbox>
		{/each}
	</div>
</section>
