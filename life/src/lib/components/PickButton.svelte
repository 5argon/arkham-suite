<!-- @component One choice in a list to pick from (a player, a play group): a full-width row that highlights on hover. -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		onclick: () => void;
		/** How the content is laid out; a line with a gap by default. */
		class?: string;
		children: Snippet;
	}
	let { onclick, class: klass = 'flex items-center gap-2', children }: Props = $props();
</script>

<button
	type="button"
	class="hover:bg-primary-100 dark:hover:bg-primary-800 rounded p-2 text-left {klass}"
	{onclick}
>
	{@render children()}
</button>
