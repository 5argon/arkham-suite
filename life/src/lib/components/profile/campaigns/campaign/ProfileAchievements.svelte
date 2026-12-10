<!-- @component Official achievements per campaign with their text and an icon for how each is checked; list achievements expand into their items. -->
<script lang="ts">
	import { safeMarkup } from '$lib/profile/markup';
	import * as m from '$lib/paraglide/messages.js';
	import { FaIcon, FaIconType } from '@5argon/arkham-life-ui';
	import type { ProfileFamily } from '$lib/campaign/achievements/achievement-aggregate';
	import {
		AchievementKind,
		AchievementMark,
		HoverTip,
		HoverTipState,
		UNREACHED
	} from '$lib/components/profile/_primitives';
	import { difficultyLabel } from '$lib/campaign/utils/difficulty';

	let {
		families,
		showFamilyName = true
	}: {
		families: ProfileFamily[];
		showFamilyName?: boolean;
	} = $props();

	const tip = new HoverTipState();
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
								<AchievementKind scope={a.scope} />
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
