<!-- @component How an achievement is checked, as a small icon with its hover: inferred from the campaign log, from the log and scenario outcomes, or kept by hand. -->
<script lang="ts">
	import { FaIcon, FaIconType } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import HoverTip from './HoverTip.svelte';
	import { HoverTipState } from './hover-tip.svelte';

	let {
		scope,
		partlyInferred = false
	}: {
		scope: 'log' | 'extra' | 'manual';
		/** A manual one the log proves earned in some plays. */
		partlyInferred?: boolean;
	} = $props();

	const icon = $derived(
		scope === 'extra'
			? FaIconType.AchievementInferredExtra
			: scope === 'log'
				? FaIconType.AchievementInferred
				: FaIconType.AchievementManual
	);
	const label = $derived(
		scope === 'extra'
			? m.campaign_achievement_kind_extra()
			: scope === 'log'
				? m.campaign_achievement_kind_log()
				: partlyInferred
					? m.campaign_achievement_kind_manual_partly()
					: m.campaign_achievement_kind_manual()
	);
	const tip = new HoverTipState();
</script>

<span
	role="img"
	aria-label={label}
	class="text-primary-400 dark:text-primary-500 inline-flex shrink-0 cursor-help text-[0.85em]"
	onmouseenter={(e) => tip.showText(label, e)}
	onmouseleave={tip.hide}
>
	<FaIcon {icon} />
</span>
<HoverTip {tip} />
