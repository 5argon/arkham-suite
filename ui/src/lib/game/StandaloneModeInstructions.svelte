<!--
@component
A scenario's Standalone Mode Instructions as a campaign guide prints them in a box: the sentence that
opens them, then their bullets, some with bullets of their own. Chaos tokens in the text are written
like `[skull]` and drawn as icons.
-->
<script lang="ts" module>
	export interface StandaloneModeInstructionsItem {
		text: string;
		items?: string[];
	}
</script>

<script lang="ts">
	import { parseArkhamMarkup } from '../typography/arkham-markup.js';

	interface Prop {
		/** Which version of the scenario they are for, when the guide prints them per version. */
		version?: string;
		intro: string;
		items: StandaloneModeInstructionsItem[];
	}

	const { version, intro, items }: Prop = $props();

	function markup(text: string): string {
		const escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
		return parseArkhamMarkup(escaped);
	}
</script>

<section
	class="border-primary-900/30 dark:border-primary-200/30 bg-primary-50/70 dark:bg-primary-950/30 text-primary-950 dark:text-primary-50 rounded border-2 p-3 text-sm lg:p-4"
>
	{#if version}
		<h4 class="heading mb-1 text-base">{version}</h4>
	{/if}
	<!-- eslint-disable svelte/no-at-html-tags -- the text is escaped before the token icons go in -->
	<p class="italic">{@html markup(intro)}</p>
	<ul class="mt-2 list-disc space-y-1.5 pl-5">
		{#each items as item (item.text)}
			<li>
				{@html markup(item.text)}
				{#if item.items?.length}
					<ul class="mt-1 list-[circle] space-y-1 pl-5">
						{#each item.items as sub (sub)}
							<li>{@html markup(sub)}</li>
						{/each}
					</ul>
				{/if}
			</li>
		{/each}
	</ul>
	<!-- eslint-enable svelte/no-at-html-tags -->
</section>

<style>
	.heading {
		font-family: 'Heading';
	}
</style>
