<script lang="ts">
	import { Footer } from '@5argon/arkham-life-ui';
	import SvelteMarkdown from 'svelte-marked';
	import MarkdownLink from '$lib/design/components/basic/MarkdownLink.svelte';

	import footerMd from '$lib/md/footer.md?raw';
	import { markdownTokens } from '$lib/md/markdown-tokens';
</script>

<Footer>
	<div>
		<SvelteMarkdown
			renderers={{
				link: MarkdownLink
			}}
			source={markdownTokens(footerMd)}
		/>
	</div>
</Footer>
