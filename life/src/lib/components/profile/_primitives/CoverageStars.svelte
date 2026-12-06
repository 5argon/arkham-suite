<!-- @component The stars of a coverage award (`profileAwards`), hovering to what they stand for; none where the profile shows awards without stars. -->
<script lang="ts">
	import { awardStars } from '$lib/campaign/decks/card-views';
	import type { CoverageAward } from '$lib/campaign/profile/profile-settings';
	import { profileCoverageIndicators } from '$lib/components/profile/_framework/profile-awards';
	import * as m from '$lib/paraglide/messages.js';
	import HoverTip from './HoverTip.svelte';
	import { HoverTipState } from './hover-tip.svelte';

	let { award }: { award: CoverageAward } = $props();

	const label = $derived(award === 100 ? '100%' : m.cards_utilization_over({ percent: award }));
	const tip = new HoverTipState();
	const indicators = profileCoverageIndicators();
</script>

{#if indicators().stars}<span
		role="img"
		aria-label={label}
		class="shrink-0 cursor-default leading-none tracking-tighter text-yellow-500 dark:text-yellow-400"
		onmouseenter={(e) => tip.showText(label, e)}
		onmouseleave={tip.hide}>{awardStars(award)}</span
	>
	<HoverTip {tip} />{/if}
