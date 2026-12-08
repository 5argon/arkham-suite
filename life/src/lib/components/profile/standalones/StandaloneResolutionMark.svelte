<!-- @component A standalone play's resolution: the face of what it counts as, or its R1 / No chip when the profile hides campaign outcomes, saying nothing of which is a win. -->
<script lang="ts">
	import type { EndingKind } from '$lib/campaign/outcomes/clear-status';
	import { profileOutcomes } from '$lib/components/profile/_framework/profile-outcomes';
	import { OutcomeFace } from '$lib/components/profile/_primitives';
	import ResolutionChips from '$lib/components/profile/campaigns/campaign/ResolutionChips.svelte';

	let {
		resolution,
		kind,
		label,
		reached = true,
		size
	}: {
		/** Null when the play has none recorded: a dash. */
		resolution: string | null;
		kind: EndingKind | null;
		label: string;
		reached?: boolean;
		size?: string;
	} = $props();

	const outcomes = profileOutcomes();
</script>

{#if resolution && !outcomes.campaign}
	<ResolutionChips ids={[resolution]} visited={new Set(reached ? [resolution] : [])} />
{:else}
	<OutcomeFace kind={resolution ? kind : null} {label} {reached} {size} />
{/if}
