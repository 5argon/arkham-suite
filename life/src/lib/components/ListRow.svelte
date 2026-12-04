<!-- @component One row of a list of people, groups, files or entries: a tinted bar with its content in a line. -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** Let the content wrap onto more lines when it does not fit. */
		wrap?: boolean;
		/** A tighter row, for lists inside a modal. */
		dense?: boolean;
		class?: string;
		children: Snippet;
	}
	let { wrap = false, dense = false, class: klass = '', children }: Props = $props();
</script>

<div
	class="bg-primary-100 dark:bg-primary-800 flex items-center gap-3 rounded {dense
		? 'p-2'
		: 'p-3'} {wrap ? 'flex-wrap' : ''} {klass}"
>
	{@render children()}
</div>
