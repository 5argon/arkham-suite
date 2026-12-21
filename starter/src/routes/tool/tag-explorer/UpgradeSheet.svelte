<!--
@component
A customizable card's upgrade sheet: each upgrade with its boxes and text, and the tags it gives the card.
-->
<script lang="ts">
	import { SectionSeparator } from '@5argon/arkham-life-ui';
	import type { CardUpgrade, BaseTag } from '@5argon/arkham-tags';
	import * as m from '$lib/paraglide/messages.js';
	import { upgradeTextHtml } from '$lib/tag-text';
	import type { Snippet } from 'svelte';

	interface Prop {
		upgrades: readonly CardUpgrade[];
		tags: readonly BaseTag[];
		/** A tag as a chip, the same as the card's other tags. */
		chip: Snippet<[BaseTag]>;
	}
	const { upgrades, tags, chip }: Prop = $props();

	const tagsOf = (name: string) => tags.filter((tag) => tag.upgrade === name);
</script>

<SectionSeparator inner title={m.tool_tag_explorer_upgrade_sheet()} />
<ol class="mt-2 mb-4 space-y-3">
	{#each upgrades as { name, boxes, text } (name)}
		<li>
			<p class="text-primary-950 dark:text-primary-50 text-sm leading-snug">
				<span aria-hidden="true" class="mr-1 inline-flex gap-0.5 align-[-0.1em]">
					{#each { length: boxes }, i (i)}
						<span
							class="border-primary-700 dark:border-primary-300 inline-block size-3 rounded-[2px] border"
						></span>
					{/each}
				</span>
				<span class="sr-only">{m.tool_tag_explorer_upgrade_boxes({ count: boxes })}</span>
				<b>{name}.</b>
				<!-- eslint-disable-next-line svelte/no-at-html-tags -->
				{@html upgradeTextHtml(text)}
			</p>
			{#if tagsOf(name).length > 0}
				<div class="mt-1.5 flex flex-wrap gap-2">
					{#each tagsOf(name) as tag (JSON.stringify(tag))}{@render chip(tag)}{/each}
				</div>
			{/if}
		</li>
	{/each}
</ol>
