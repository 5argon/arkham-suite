<script lang="ts">
	import { packCards } from '$lib/tag-explorer';
	import PlaceHeading from '../../PlaceHeading.svelte';
	import TagCardResults from '../../TagCardResults.svelte';

	import type { PageProps } from './$types';

	const { data }: PageProps = $props();
</script>

<PlaceHeading name={data.pack.name} />
<TagCardResults cards={packCards(data.pack.product)} copies />
