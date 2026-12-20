<script lang="ts">
	import Markdown from '$lib/design/components/basic/Markdown.svelte';
	import helpMd from '$lib/md/divider-cut.md?raw';
	import { MarginFull, MarginText, PageLead } from '@5argon/arkham-life-ui';
	import OpenGraph from '$lib/components/OpenGraph.svelte';
	import * as m from '$lib/paraglide/messages.js';
</script>

<OpenGraph
	description={m.divider_cut_description()}
	image="image/resource/divider.webp"
	title={m.divider_cut_title()}
	url="/divider/cut"
	canonical
/>

<MarginFull>
	<PageLead title={m.divider_cut_title()} />
</MarginFull>

<MarginText>
	<Markdown source={helpMd} />
</MarginText>
