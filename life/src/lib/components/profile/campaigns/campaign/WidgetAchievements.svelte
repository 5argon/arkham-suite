<!-- @component A widget's achievements under an "Achievements" label: each trophy lit when earned, with its count, hovering to its text and the difficulties it was earned on. -->
<script lang="ts">
	import type { ProfileFamilyAchievement } from '$lib/campaign/achievements/achievement-aggregate';
	import { difficultyLabel } from '$lib/campaign/utils/difficulty';
	import type { WidgetContext } from '$lib/components/profile/_framework/widget-context';
	import {
		AchievementMark,
		HoverTip,
		HoverTipState,
		SectionLabel,
		UNREACHED
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		achievements
	}: {
		achievements: ProfileFamilyAchievement[];
	} = $props();

	const tip = new HoverTipState();
</script>

{#if achievements.length}
	<div>
		<SectionLabel>{m.campaign_scenario_achievements()}</SectionLabel>
		<ul class="flex flex-wrap gap-x-4 gap-y-1">
			{#each achievements as a (a.id)}
				<li
					role="note"
					aria-label="{a.title}{a.text ? ` — ${a.text}` : ''}"
					class="flex cursor-default items-center gap-1.5 text-xs {a.earned ? '' : UNREACHED}"
					onmouseenter={(e) =>
						tip.show(
							a.text ?? '',
							a.earned
								? m.campaign_achievements_earned_on({
										tiers: a.earnedDifficulties.map(difficultyLabel).join(', ')
									})
								: '',
							e
						)}
					onmouseleave={tip.hide}
				>
					<AchievementMark earned={a.earned} count={a.earnCount}>
						<span class="font-medium text-black dark:text-white">{a.title}</span>
					</AchievementMark>
				</li>
			{/each}
		</ul>
	</div>
	<HoverTip {tip} markup />
{/if}

<script lang="ts" module>
	/** `ids` of the page's achievements, in that order; none when the slot hides achievements. */
	export function achievementsOf(
		ctx: Pick<WidgetContext, 'achievements' | 'config'>,
		ids: readonly string[]
	): ProfileFamilyAchievement[] {
		if (ctx.config.hideAchievements === true) return [];
		return ids.flatMap((id) => ctx.achievements.filter((a) => a.id === id));
	}
</script>
