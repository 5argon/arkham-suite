<script lang="ts">
	import { PageLead, TextParagraph } from '@5argon/arkham-life-ui';
	import { Product } from '@5argon/arkham-kohaku';
	import { u as stringUtils } from '@5argon/arkham-string';
	import OpenGraph from '$lib/components/OpenGraph.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import PreconListBanner from './PreconListBanner.svelte';

	import type { PageProps } from './$types';

	const { data }: PageProps = $props();

	const core = stringUtils.productName(Product.CoreSet2026);
</script>

<!-- On hold, like the pages it leads to. -->
<OpenGraph
	description={m.precon_description({ core })}
	image="image/resource/precon.webp"
	title={m.precon_title()}
	url="/precon"
	noindex
/>

<PageLead title={m.precon_title()} image="/image/resource/precon.webp" />

<div class="mx-auto max-w-4xl px-4 py-6">
	<TextParagraph>
		{m.precon_intro_before_strong({ core })}
		<strong>{m.precon_intro_strong()}</strong>{m.precon_intro_after_strong()}
	</TextParagraph>

	<TextParagraph>
		{m.precon_design_before_strong()} <strong>{m.precon_design_strong()}</strong>
		{m.precon_design_after_strong()}
	</TextParagraph>

	<TextParagraph>
		{m.precon_advice_before_strong()} <strong>{m.precon_advice_strong()}</strong>
		{m.precon_advice_after_strong()}
	</TextParagraph>

	<div class="flex flex-col gap-4">
		{#each data.investigators as { card, slug } (slug)}
			<PreconListBanner {card} imageUrl="/image/precon/{slug}.webp" href="/precon/{slug}" />
		{/each}
	</div>
</div>
