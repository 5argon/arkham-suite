<script lang="ts">
	import OpenGraph from '$lib/components/OpenGraph.svelte';
	import * as m from '$lib/paraglide/messages.js';

	import type { ExploreData } from './+page';
	import ExpansionSpread from '$lib/design/components/expansion/ExpansionSpread.svelte';

	export let data: ExploreData;
	$: q = data.q;
</script>

<OpenGraph
	description={m.resource_player_cards_description()}
	image="image/resource/player.webp"
	title={m.resource_player_cards_title()}
	url="/player"
/>

<ExpansionSpread hasRewardCards={data.hasRewardCards} rotatingProducts={data.rotatingProducts} />
