<!-- @component How an achievement is tracked, as small icons with their hovers: across campaigns, tallied across scenarios (with the highest count kept), or a rule kept through the campaign; one only its Return To box has; and the player cards it needs. Nothing for one done in a single scenario. -->
<script lang="ts">
	import { FaIcon, FaIconType } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import HoverTip from './HoverTip.svelte';
	import { HoverTipState } from './hover-tip.svelte';

	let {
		acrossCampaigns,
		acrossScenarios,
		tally,
		returnToOnly,
		needsCards
	}: {
		acrossCampaigns?: boolean;
		acrossScenarios?: 'tally' | 'rule';
		/** The highest count kept for a tally, shown beside its icon, and its goal. */
		tally?: { highest: number; goal?: number };
		returnToOnly?: boolean;
		/** Card codes. */
		needsCards?: string[];
	} = $props();

	interface Mark {
		id: string;
		icon: FaIconType;
		title: string;
		/** Written beside the icon. */
		text?: string;
		/** A second line in the hover. */
		detail?: string;
	}
	const marks: Mark[] = $derived([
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
						title: m.campaign_achievement_tally(),
						...(tally
							? {
									text: tally.goal ? `${tally.highest}/${tally.goal}` : String(tally.highest),
									detail: m.campaign_achievement_tally_highest({ count: tally.highest })
								}
							: {})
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
		aria-label={mark.detail ? `${mark.title}. ${mark.detail}` : mark.title}
		class="text-primary-400 dark:text-primary-500 inline-flex shrink-0 cursor-help items-center gap-1 text-[0.85em]"
		onmouseenter={(e) =>
			mark.detail ? tip.show(mark.title, mark.detail, e) : tip.showText(mark.title, e)}
		onmouseleave={tip.hide}
	>
		<FaIcon icon={mark.icon} />
		{#if mark.text}
			<span class="text-primary-700 dark:text-primary-200 font-semibold tabular-nums"
				>{mark.text}</span
			>
		{/if}
	</span>
{/each}
{#if marks.length}
	<HoverTip {tip} />
{/if}
