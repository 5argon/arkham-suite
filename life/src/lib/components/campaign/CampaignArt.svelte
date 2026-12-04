<!-- @component A campaign's box art filling its box, or nothing when the campaign has none. -->
<script lang="ts">
	import { campaignArtUrl } from './campaign-identity';

	let { campaignCode }: { campaignCode: string | null | undefined } = $props();

	let failed = $state(false);
</script>

{#if campaignCode && !failed}
	<img
		src={campaignArtUrl(campaignCode)}
		alt=""
		class="h-full w-full object-cover"
		onerror={() => (failed = true)}
	/>
{/if}
