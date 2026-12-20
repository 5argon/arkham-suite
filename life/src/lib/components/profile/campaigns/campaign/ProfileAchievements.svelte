<!-- @component Official achievements per campaign with their text, the icon of the scenario one is earned in, and icons for how each is checked and tracked; list achievements expand into their items. -->
<script lang="ts">
	import { safeMarkup } from '$lib/profile/markup';
	import * as m from '$lib/paraglide/messages.js';
	import { FaIcon, FaIconType } from '@5argon/arkham-life-ui';
	import type { ProfileFamily } from '$lib/campaign/achievements/achievement-aggregate';
	import {
		AchievementKind,
		AchievementMark,
		AchievementTracking,
		HoverTip,
		HoverTipState,
		ScenarioSetIcon,
		UNREACHED
	} from '$lib/components/profile/_primitives';
	import { difficultyLabel } from '$lib/campaign/utils/difficulty';
	import { scenarioName } from '$lib/campaign/records/campaign-log-source';
	import { isReturnToCode } from '$lib/campaign/records/campaign-family';

	let {
		families,
		showFamilyName = true
	}: {
		families: ProfileFamily[];
		showFamilyName?: boolean;
	} = $props();

	const tip = new HoverTipState();

	/** The scenario an achievement's icon shows. On the original campaign's page, a Return To
	 *  achievement it shares is earned in the original scenario too, so it shows that one. */
	function shownScenario(family: string, scenario: string, returnToOnly?: boolean): string {
		return returnToOnly || isReturnToCode(family) ? scenario : scenario.replace(/^return_to_/, '');
	}
</script>

{#if families.length}
	<div class="@container space-y-4">
		{#each families as fam (fam.family)}
			<div>
				{#if showFamilyName}
					<div class="mb-1.5 flex items-baseline justify-between">
						<h3 class="font-bold text-black dark:text-white">{fam.name}</h3>
						<span class="text-primary-500 text-sm tabular-nums">{fam.earned}/{fam.total}</span>
					</div>
				{/if}
				<ul class="space-y-2.5">
					{#each fam.achievements as a (a.id)}
						<li class="text-sm">
							<div class="flex items-center gap-2">
								<div
									role="note"
									aria-label={a.earned
										? m.campaign_achievements_earned_on({
												tiers: a.earnedDifficulties.map(difficultyLabel).join(', ')
											})
										: undefined}
									class="flex w-fit cursor-default items-center gap-2 {a.earned ? '' : UNREACHED}"
									onmouseenter={(e) =>
										a.earned &&
										tip.showText(
											m.campaign_achievements_earned_on({
												tiers: a.earnedDifficulties.map(difficultyLabel).join(', ')
											}),
											e
										)}
									onmouseleave={tip.hide}
								>
									<AchievementMark earned={a.earned} count={a.earnCount}>
										<span class="font-medium text-black dark:text-white">{a.title}</span>
									</AchievementMark>
								</div>
								{#if a.scenario}
									{@const scenarioId = shownScenario(fam.family, a.scenario, a.returnToOnly)}
									{@const scenario = scenarioName(fam.family, scenarioId)}
									<span
										role="img"
										aria-label={scenario}
										class="text-primary-400 dark:text-primary-500 inline-flex shrink-0 cursor-help leading-none"
										onmouseenter={(e) => tip.showText(scenario, e)}
										onmouseleave={tip.hide}
									>
										<ScenarioSetIcon {scenarioId} />
									</span>
								{/if}
								<AchievementKind scope={a.scope} partlyInferred={a.partlyInferred} />
								<AchievementTracking
									acrossCampaigns={a.acrossCampaigns}
									acrossScenarios={a.acrossScenarios}
									tally={a.tally}
									returnToOnly={a.returnToOnly}
									needsCards={a.needsCards}
								/>
							</div>
							{#if a.text}
								<p class="text-primary-500 mt-0.5 pl-6 text-xs {a.earned ? '' : UNREACHED}">
									{@html safeMarkup(a.text)}
								</p>
							{/if}
							{#if a.items?.length}
								<ul
									class="mt-1 grid grid-cols-1 gap-x-4 gap-y-0.5 pl-6 @sm:grid-cols-2 {a.earned
										? ''
										: UNREACHED}"
								>
									{#each a.items as it (it.id)}
										<li class="flex items-center gap-1.5 text-xs {it.earned ? '' : UNREACHED}">
											<span
												class={it.earned
													? 'text-secondary-500'
													: 'text-primary-300 dark:text-primary-600'}
											>
												<FaIcon icon={FaIconType.CheckBox} />
											</span>
											<span class="text-primary-700 dark:text-primary-300">{it.label}</span>
										</li>
									{/each}
								</ul>
							{/if}
						</li>
					{/each}
				</ul>
			</div>
		{/each}
	</div>
	<HoverTip {tip} />
{/if}
