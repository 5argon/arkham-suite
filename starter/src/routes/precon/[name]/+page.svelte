<script lang="ts">
	import { Product } from '@5argon/arkham-kohaku';
	import { u as stringUtils } from '@5argon/arkham-string';
	import OpenGraph from '$lib/components/OpenGraph.svelte';
	import * as m from '$lib/paraglide/messages.js';

	import PreconPage from '../PreconPage.svelte';
	import type { PageProps } from './$types';

	const { data }: PageProps = $props();
</script>

<!-- Nothing is written on these pages yet. -->
<OpenGraph
	description={m.precon_description({ core: stringUtils.productName(Product.CoreSet2026) })}
	image="image/precon/{data.slug}.webp"
	title={m.precon_title()}
	url="/precon/{data.slug}"
	noindex
/>

<PreconPage slug={data.slug} />
