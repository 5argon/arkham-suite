<!--
@component
A square screenshot of what a setting changes, swapped as its options change. The variants given load
with the page, so a swap shows at once; the square box keeps a swap from moving the page. `dim` greys
it out while the options it shows are disabled.
-->
<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';

	let {
		src,
		variants = null,
		caption = null,
		dim = false
	}: {
		/** The variant to show, one of `variants`. */
		src: string;
		/** Every screenshot the options can show, loaded with the page; left out, only the one shown
		 *  loads. */
		variants?: readonly string[] | null;
		/** Where the screenshot is from, after "Preview". */
		caption?: string | null;
		/** What it shows is off for now, like the options under it. */
		dim?: boolean;
	} = $props();

	const shown = $derived(variants ?? [src]);
</script>

<figure class={['w-full max-w-sm min-w-0', dim && 'opacity-40 grayscale']}>
	<figcaption class="text-primary-500 dark:text-primary-400 mb-1 text-xs">
		{m.settings_preview()}{caption ? ` · ${caption}` : ''}
	</figcaption>
	<!-- Every variant takes the same square cell (the screenshots are square), so a swap moves nothing
	     around it, even while the next one loads. -->
	<div class="grid aspect-square">
		{#each shown as v (v)}
			<img
				src={v}
				alt=""
				class="border-primary-300 dark:border-primary-600 col-start-1 row-start-1 w-full self-start rounded-lg border {v ===
				src
					? 'visible'
					: 'invisible'}"
			/>
		{/each}
	</div>
</figure>
