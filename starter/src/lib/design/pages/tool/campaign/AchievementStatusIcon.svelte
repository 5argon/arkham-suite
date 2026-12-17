<script lang="ts">
	import type { InferenceLogSource } from '@5argon/arkham-campaign-data';
	import { FaIcon, FaIconType, HoverTooltip } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';

	// `log` and `extra` ones are inferred (a gear): from the campaign log alone, or with scenario
	// results too. Clicking the gear opens the
	// caller's modal listing what is looked for. `manual` ones are checked by hand.
	let {
		scope,
		source = 'notes',
		partlyInferred = false,
		opensRules = false,
		onClick
	}: {
		scope: 'log' | 'extra' | 'manual';
		/** Where the check reads the log (`achievementLogSource`): for a manual one, what proves the
		 *  plays it can tell. */
		source?: InferenceLogSource;
		/** A manual one that some plays prove earned. */
		partlyInferred?: boolean;
		/** A manual one whose window has rules to show (what proves it, what it needs). */
		opensRules?: boolean;
		onClick?: () => void;
	} = $props();

	const isGear = $derived(scope !== 'manual');
	let hovered = $state(false);
	let referenceElement: HTMLElement | null = $state(null);

	const icon = $derived(isGear ? FaIconType.AchievementInferred : FaIconType.AchievementManual);
	const label = $derived.by(() => {
		if (scope === 'log')
			return source === 'storyBox'
				? m.campaign_achievement_tip_story_box()
				: source === 'both'
					? m.campaign_achievement_tip_log_story_box()
					: m.campaign_achievement_tip_log();
		if (scope === 'extra') return m.campaign_achievement_tip_extra();
		if (!partlyInferred) return m.campaign_achievement_tip_manual();
		return source === 'storyBox'
			? m.campaign_achievement_tip_manual_partly_story_box()
			: source === 'none'
				? m.campaign_achievement_tip_manual_partly()
				: m.campaign_achievement_tip_manual_partly_log();
	});
</script>

{#if isGear || opensRules}
	<button
		type="button"
		bind:this={referenceElement}
		onmouseenter={() => (hovered = true)}
		onmouseleave={() => (hovered = false)}
		onclick={() => onClick?.()}
		aria-label={label}
		class="cursor-pointer text-secondary-500 dark:text-secondary-400 hover:text-secondary-700"
	>
		<FaIcon {icon} />
	</button>
{:else}
	<span
		bind:this={referenceElement}
		onmouseenter={() => (hovered = true)}
		onmouseleave={() => (hovered = false)}
		role="none"
		class="cursor-help text-secondary-500 dark:text-secondary-400"
	>
		<FaIcon {icon} />
	</span>
{/if}

<HoverTooltip visible={hovered} {referenceElement}>
	<span
		class="px-1 py-1 text-xs whitespace-normal max-w-xs not-italic text-primary-900 dark:text-primary-100"
	>
		{label}
	</span>
</HoverTooltip>
