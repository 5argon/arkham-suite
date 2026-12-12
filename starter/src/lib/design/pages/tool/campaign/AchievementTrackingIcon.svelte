<!-- @component How an achievement is tracked, as one icon with its hover: across campaigns, tallied across scenarios, or a rule kept through the campaign; that only its Return To box has it; or the player cards it needs. -->
<script lang="ts">
	import { FaIcon, FaIconType, HoverTooltip } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';

	let { kind }: { kind: 'campaigns' | 'tally' | 'rule' | 'returnTo' | 'cards' } = $props();

	let hovered = $state(false);
	let referenceElement: HTMLElement | null = $state(null);

	const icon = $derived(
		kind === 'campaigns'
			? FaIconType.AchievementAcrossCampaigns
			: kind === 'tally'
				? FaIconType.AchievementTally
				: kind === 'rule'
					? FaIconType.AchievementRule
					: kind === 'returnTo'
						? FaIconType.AchievementReturnToOnly
						: FaIconType.AchievementNeedsCards
	);
	const title = $derived(
		kind === 'campaigns'
			? m.campaign_achievement_across_campaigns()
			: kind === 'tally'
				? m.campaign_achievement_tally()
				: kind === 'rule'
					? m.campaign_achievement_rule()
					: kind === 'returnTo'
						? m.campaign_achievement_return_to_only()
						: m.campaign_achievement_needs_cards()
	);
</script>

<span
	bind:this={referenceElement}
	onmouseenter={() => (hovered = true)}
	onmouseleave={() => (hovered = false)}
	role="img"
	aria-label={title}
	class="cursor-help text-secondary-500 dark:text-secondary-400"
>
	<FaIcon {icon} />
</span>

<HoverTooltip visible={hovered} {referenceElement}>
	<span
		class="block max-w-xs px-1 py-1 text-xs whitespace-normal not-italic text-primary-900 dark:text-primary-100"
	>
		{title}
	</span>
</HoverTooltip>
