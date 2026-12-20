<script lang="ts">
	import { MarginFull, MarginText, PageLead } from '@5argon/arkham-life-ui';
	import OpenGraph from '$lib/components/OpenGraph.svelte';
	import Markdown from '$lib/design/components/basic/Markdown.svelte';
	import mdText from '$lib/md/about.md?raw';
	import * as m from '$lib/paraglide/messages.js';
</script>

<OpenGraph
	description={m.about_description()}
	image="image/resource/starter.webp"
	title={m.about_title()}
	url="/about"
	canonical
/>

<MarginFull>
	<PageLead title={m.about_title()} />
</MarginFull>

<MarginText>
	<Markdown source={mdText} />
</MarginText>
