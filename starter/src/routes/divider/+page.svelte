<script lang="ts">
	import SvelteMarkdown from 'svelte-marked';

	import MarkdownImage from '$lib/design/components/basic/MarkdownImage.svelte';
	import MarkdownParagraph from '$lib/design/components/basic/MarkdownParagraph.svelte';
	import MarkdownHeading from '$lib/design/components/basic/MarkdownHeading.svelte';
	import MarkdownList from '$lib/design/components/basic/MarkdownList.svelte';
	import MarkdownListItem from '$lib/design/components/basic/MarkdownListItem.svelte';
	import MarkdownLink from '$lib/design/components/basic/MarkdownLink.svelte';
	import { MarginFull, MarginText, PageLead } from '@5argon/arkham-life-ui';
	import OpenGraph from '$lib/components/OpenGraph.svelte';
	import helpMd from '$lib/md/divider.md?raw';
	import { markdownTokens } from '$lib/md/markdown-tokens';
	import * as m from '$lib/paraglide/messages.js';
</script>

<OpenGraph
	description={m.resource_the_3mm_divider_description()}
	image="image/resource/divider.webp"
	title={m.divider_title()}
	url="/divider"
/>

<MarginFull>
	<PageLead title={m.divider_title()} />
</MarginFull>

<MarginText>
	<SvelteMarkdown
		renderers={{
			image: MarkdownImage,
			// @ts-expect-error - svelte-marked 0.8.0 expects Svelte 4 component types, but we're using Svelte 5
			paragraph: MarkdownParagraph,
			// @ts-expect-error - svelte-marked 0.8.0 expects Svelte 4 component types, but we're using Svelte 5
			heading: MarkdownHeading,
			list: MarkdownList,
			listitem: MarkdownListItem,
			link: MarkdownLink
		}}
		source={markdownTokens(helpMd)}
	/>
</MarginText>
