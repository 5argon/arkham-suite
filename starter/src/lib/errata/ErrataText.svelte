<!--
@component
The words of one correction under what it corrects.
-->
<script lang="ts">
	import { parseArkhamMarkup } from '@5argon/arkham-life-ui/arkham-markup';
	import type { Snippet } from 'svelte';

	interface Props {
		title: Snippet;
		/**
		 * A line starting with `- ` is a bullet point, and with `-- ` a sub-bullet.
		 */
		text: string;
	}
	const { title, text }: Props = $props();

	const lines = $derived(
		text.split('\n').map((line) => {
			const [, dashes, words] = /^(-{0,2}) ?(.*)$/.exec(line)!;
			// A chaos token like –4 stays on one line.
			const html = parseArkhamMarkup(words).replace(/(?<=\s)–\d/g, '<nobr>$&</nobr>');
			return { level: dashes.length, html };
		})
	);
</script>

<div class="title">{@render title()}</div>
{#each lines as { level, html } (html)}
	<div class="line" class:bullet={level === 1} class:sub-bullet={level === 2}>
		{#if level > 0}<span class="icon-{level === 1 ? 'guide_bullet' : 'bullet'}"></span>{/if}
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- the texts of errata.ts -->
		{@html html}
	</div>
{/each}

<style>
	.title {
		font-weight: bold;
	}

	.line :global([class^='icon-']) {
		font-size: 0.92em;
	}

	.line > [class^='icon-'] {
		position: absolute;
		top: 0.2em;
		left: 0;
		color: #7c2f27;
	}

	.sub-bullet > [class^='icon-'] {
		color: #4c5a36;
	}

	.bullet,
	.sub-bullet {
		position: relative;
		margin-top: 0.3em;
		padding-left: 1.2em;
	}

	.sub-bullet {
		margin-left: 1.2em;
		padding-left: 1em;
	}
</style>
