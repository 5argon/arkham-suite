<script lang="ts">
	import Markdown from '$lib/design/components/basic/Markdown.svelte';
	import { MarginFull, MarginText, PageLead } from '@5argon/arkham-life-ui';
	import OpenGraph from '$lib/components/OpenGraph.svelte';
	import helpMd from '$lib/md/divider.md?raw';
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
	<Markdown source={helpMd} />
</MarginText>
