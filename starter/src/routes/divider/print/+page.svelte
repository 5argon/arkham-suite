<script lang="ts">
	import SvelteMarkdown from 'svelte-marked';

	import MarkdownImage from '$lib/design/components/basic/MarkdownImage.svelte';
	import helpMd from '$lib/md/divider-print.md?raw';
	import { markdownTokens } from '$lib/md/markdown-tokens';
	import { PageLead } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
</script>

<svelte:head>
	<title>{m.divider_print_page_title()}</title>
</svelte:head>

<PageLead title={m.divider_print_title()} />

<SvelteMarkdown renderers={{ image: MarkdownImage }} source={markdownTokens(helpMd)} />
