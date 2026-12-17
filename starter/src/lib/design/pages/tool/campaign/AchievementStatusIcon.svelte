<script lang="ts">
	import { FaIcon, FaIconType, HoverTooltip } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';

	// `log` and `extra` ones are inferred (a gear): from the campaign log alone, or with scenario
	// results too. Clicking the gear opens the
	// caller's modal listing what is looked for. `manual` ones are checked by hand.
	let {
		scope,
		implied,
		onClick
	}: {
		scope: 'log' | 'extra' | 'manual';
		/** A manual one that some plays prove earned: from the campaign log, or from other things
		 *  such as the decks. */
		implied?: 'log' | 'other';
		onClick?: () => void;
	} = $props();

	const isGear = $derived(scope !== 'manual');
	let hovered = $state(false);
	let referenceElement: HTMLElement | null = $state(null);

	const icon = $derived(isGear ? FaIconType.AchievementInferred : FaIconType.AchievementManual);
	const label = $derived(
		scope === 'log'
			? m.campaign_achievement_tip_log()
			: scope === 'extra'
				? m.campaign_achievement_tip_extra()
				: implied === 'log'
					? m.campaign_achievement_tip_manual_partly_log()
					: implied === 'other'
						? m.campaign_achievement_tip_manual_partly()
						: m.campaign_achievement_tip_manual()
	);
</script>

{#if isGear}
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
