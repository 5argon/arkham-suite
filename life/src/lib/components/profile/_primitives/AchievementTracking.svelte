<!-- @component How an achievement is tracked, as small icons with their hovers: across campaigns, tallied across scenarios, or a rule kept through the campaign; one only its Return To box has; and the player cards it needs. Nothing for one done in a single scenario. -->
<script lang="ts">
	import { FaIcon, FaIconType } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import HoverTip from './HoverTip.svelte';
	import { HoverTipState } from './hover-tip.svelte';

	let {
		acrossCampaigns,
		acrossScenarios,
		returnToOnly,
		needsCards
	}: {
		acrossCampaigns?: boolean;
		acrossScenarios?: 'tally' | 'rule';
		returnToOnly?: boolean;
		/** Card codes. */
		needsCards?: string[];
	} = $props();

	const marks: { id: string; icon: FaIconType; title: string }[] = $derived([
		...(acrossCampaigns
			? [
					{
						id: 'campaigns',
						icon: FaIconType.AchievementAcrossCampaigns,
						title: m.campaign_achievement_across_campaigns()
					}
				]
			: []),
		...(acrossScenarios === 'tally'
			? [
					{
						id: 'tally',
						icon: FaIconType.AchievementTally,
						title: m.campaign_achievement_tally()
					}
				]
			: acrossScenarios === 'rule'
				? [
						{
							id: 'rule',
							icon: FaIconType.AchievementRule,
							title: m.campaign_achievement_rule()
						}
					]
				: []),
		...(returnToOnly
			? [
					{
						id: 'returnTo',
						icon: FaIconType.AchievementReturnToOnly,
						title: m.campaign_achievement_return_to_only()
					}
				]
			: []),
		...(needsCards?.length
			? [
					{
						id: 'cards',
						icon: FaIconType.AchievementNeedsCards,
						title: m.campaign_achievement_needs_cards()
					}
				]
			: [])
	]);
	const tip = new HoverTipState();
</script>

{#each marks as mark (mark.id)}
	<span
		role="img"
		aria-label={mark.title}
		class="text-primary-400 dark:text-primary-500 inline-flex shrink-0 cursor-help text-[0.85em]"
		onmouseenter={(e) => tip.showText(mark.title, e)}
		onmouseleave={tip.hide}
	>
		<FaIcon icon={mark.icon} />
	</span>
{/each}
{#if marks.length}
	<HoverTip {tip} />
{/if}
