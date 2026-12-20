<!--
@component
A text written in markdown, in the site's own headings, paragraphs, lists, links and pictures.
-->
<script lang="ts">
	import SvelteMarkdown from 'svelte-marked';

	import { markdownTokens } from '$lib/md/markdown-tokens';

	import MarkdownHeading from './MarkdownHeading.svelte';
	import MarkdownImage from './MarkdownImage.svelte';
	import MarkdownLink from './MarkdownLink.svelte';
	import MarkdownList from './MarkdownList.svelte';
	import MarkdownListItem from './MarkdownListItem.svelte';
	import MarkdownParagraph from './MarkdownParagraph.svelte';

	const { source }: { source: string } = $props();
</script>

<SvelteMarkdown
	renderers={{
		// @ts-expect-error - svelte-marked 0.8.0 expects Svelte 4 component types, but we're using Svelte 5
		image: MarkdownImage,
		// @ts-expect-error - svelte-marked 0.8.0 expects Svelte 4 component types, but we're using Svelte 5
		paragraph: MarkdownParagraph,
		// @ts-expect-error - svelte-marked 0.8.0 expects Svelte 4 component types, but we're using Svelte 5
		heading: MarkdownHeading,
		list: MarkdownList,
		listitem: MarkdownListItem,
		link: MarkdownLink
	}}
	source={markdownTokens(source)}
/>
