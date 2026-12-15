<!-- @component A Major League Arkham season as a square with its short name (S1) on it. Fills its box; the parent sets the size, corners and border. -->
<script lang="ts">
	import { mlaSeasonShort } from '$lib/campaign/mla/mla-rounds';

	let { season }: { season: number } = $props();
</script>

<span
	class="bg-primary-800 dark:bg-primary-950 font-heading flex aspect-square size-full items-center justify-center text-lg leading-none text-white"
	>{mlaSeasonShort(season)}</span
>
