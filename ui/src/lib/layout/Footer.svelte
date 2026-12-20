<!--
@component
The bottom of every page: what the site says about itself, then the game's copyright.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import * as m from '../paraglide/messages.js';

	interface Prop {
		/** Shown over the copyright. */
		children?: Snippet;
	}
	const { children }: Prop = $props();
</script>

{#snippet link(href: string, label: string)}<a
		class="text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 underline"
		{href}
		target="_blank"
		rel="noreferrer">{label}</a
	>{/snippet}

<footer
	class="text-secondary-800 dark:text-secondary-200 mx-auto flex w-full max-w-3xl flex-col gap-4 p-2 text-center text-xs sm:p-4 sm:text-sm"
>
	{@render children?.()}
	<p>
		{m.layout_copyright_about()}
		{@render link(
			'https://www.fantasyflightgames.com/en/products/arkham-horror-the-card-game/',
			m.layout_copyright_game()
		)}{m.layout_copyright_by()}
		{@render link(
			'https://fantasyflightgames.com/',
			m.layout_copyright_publisher()
		)}{m.layout_copyright_unaffiliated()}
	</p>
</footer>
