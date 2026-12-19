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

<!-- @component A widget's achievements under an "Achievements" label: each trophy lit when earned, with its count, hovering to its text and the difficulties it was earned on, and icons for how it is checked and tracked. -->
<script lang="ts">
	import type { ProfileFamilyAchievement } from '$lib/campaign/achievements/achievement-aggregate';
	import { difficultyLabel } from '$lib/campaign/utils/difficulty';
	import type { WidgetContext } from '$lib/components/profile/_framework/widget-context';
	import {
		AchievementKind,
		AchievementMark,
		AchievementTracking,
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
				<li class="flex items-center gap-1.5 text-xs">
					<span
						role="note"
						aria-label="{a.title}: {a.summary ?? a.text}"
						class="flex cursor-default items-center gap-1.5 {a.earned ? '' : UNREACHED}"
						onmouseenter={(e) =>
							tip.show(
								a.summary ?? a.text,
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
					</span>
					<AchievementKind scope={a.scope} partlyInferred={a.partlyInferred} />
					<AchievementTracking
						acrossCampaigns={a.acrossCampaigns}
						acrossScenarios={a.acrossScenarios}
						tally={a.tally}
						returnToOnly={a.returnToOnly}
						needsCards={a.needsCards}
					/>
				</li>
			{/each}
		</ul>
	</div>
	<HoverTip {tip} markup />
{/if}
