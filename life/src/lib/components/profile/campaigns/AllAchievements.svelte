<!-- @component Achievements earned out of the total, one line per tracked campaign, under its chapter in release order; a campaign outside the chapters after them. -->
<script lang="ts">
	import { AchievementMark, SectionLabel } from '$lib/components/profile/_primitives';
	import type { ProfileFamily } from '$lib/campaign/achievements/achievement-aggregate';
	import { ALL_CAMPAIGN_GROUPS, type CampaignGroup } from '$lib/campaign/profile/profile-settings';
	import * as m from '$lib/paraglide/messages.js';

	let { families }: { families: ProfileFamily[] } = $props();

	const GROUP_LABEL: Record<CampaignGroup, () => string> = {
		chapterOne: m.home_overview_group_chapter_one,
		chapterOneReturnTo: m.home_overview_group_chapter_one_return_to,
		chapterTwo: m.home_overview_group_chapter_two
	};
	const groups = $derived(
		[...ALL_CAMPAIGN_GROUPS, null]
			.map((group) => ({
				group,
				families: families.filter((f) => f.total > 0 && (f.group ?? null) === group)
			}))
			.filter((g) => g.families.length)
	);
</script>

{#if groups.length}
	<div class="space-y-4">
		{#each groups as g (g.group ?? 'other')}
			<section>
				{#if g.group}<SectionLabel>{GROUP_LABEL[g.group]()}</SectionLabel>{/if}
				<ul class="space-y-2">
					{#each g.families as fam (fam.family)}
						<li class="flex items-center gap-2 text-sm">
							<AchievementMark earned={fam.total > 0 && fam.earned === fam.total} />
							<span class="flex-1 font-medium text-black dark:text-white">{fam.name}</span>
							<span class="text-primary-500 tabular-nums">{fam.earned}/{fam.total}</span>
						</li>
					{/each}
				</ul>
			</section>
		{/each}
	</div>
{/if}
