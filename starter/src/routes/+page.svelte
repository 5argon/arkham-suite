<script lang="ts">
	import { PageLead } from '@5argon/arkham-life-ui';

	import OpenGraph from '$lib/components/OpenGraph.svelte';
	import HomeReviews from '$lib/design/pages/review/HomeReviews.svelte';
	import * as m from '$lib/paraglide/messages.js';

	import type { PageProps } from './$types';
	import ResourcePage from './resource/ResourcePage.svelte';

	const { data }: PageProps = $props();
</script>

<OpenGraph
	description={m.common_home_description()}
	image="image/resource/starter.webp"
	url="/"
	canonical
/>

<PageLead description={m.common_home_description()} title={m.common_arkham_starter()}></PageLead>

<HomeReviews rows={data.reviews} />

<ResourcePage />
