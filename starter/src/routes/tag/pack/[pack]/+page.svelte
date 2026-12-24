<script lang="ts">
	import PlaceHeading from '../../PlaceHeading.svelte';
	import TagCardResults from '../../TagCardResults.svelte';

	import type { PageProps } from './$types';

	const { data }: PageProps = $props();
</script>

<PlaceHeading name={data.pack.name} />
<TagCardResults cards={data.pack.cards} copies boxOrder />
