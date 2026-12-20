<script lang="ts">
	import type { CampaignLog, ResolvedAchievement } from '@5argon/arkham-campaign-data';
	import {
		achievementInferScope,
		achievementLogSource,
		traceAchievement
	} from '@5argon/arkham-campaign-data';
	import { FaIcon, FaIconType, Modal, RuleTree, parseArkhamMarkup } from '@5argon/arkham-life-ui';
	import AchievementStatusIcon from './AchievementStatusIcon.svelte';
	import AchievementTrackingIcon from './AchievementTrackingIcon.svelte';
	import * as m from '$lib/paraglide/messages.js';

	interface Prop {
		achievement: ResolvedAchievement;
		log: CampaignLog | undefined;
		/** The cards its rules name, by code. */
		cardNames: Record<string, string>;
	}
	const { achievement, log, cardNames }: Prop = $props();

	const scope = $derived(achievementInferScope(achievement.def));
	const source = $derived(achievementLogSource(achievement.def));
	/** Its rules as trees, for the window its icon opens; no play here, so no results. */
	const trace = $derived(
		log
			? traceAchievement(achievement.def, log, {
					extraMark: false,
					cardName: (code) => cardNames[code] ?? code
				})
			: {}
	);
	const hasRules = $derived(
		!!(trace.earnedWhen || trace.items?.length || trace.impliedWhen || trace.needs)
	);
	let conditionsOpen = $state(false);

	// For `list` achievements (e.g. "The Gang's All Here"), the ordered sub-items
	// the player checks off, resolved to their display labels.
	const listItems = $derived.by(() => {
		const def = achievement.def;
		if (def.type !== 'list' || !def.items) return [];
		const labels = achievement.en.items ?? {};
		return def.items.map((id) => ({ id, label: labels[id] ?? id }));
	});
</script>

{#snippet conditionText(text: string)}
	{@html parseArkhamMarkup(text)}
{/snippet}

<li class="flex gap-3">
	<span class="mt-0.5 text-secondary-500 dark:text-secondary-400">
		<FaIcon icon={FaIconType.Achievement} />
	</span>
	<div class="min-w-0">
		<div class="flex items-center gap-2 font-bold text-secondary-900 dark:text-secondary-100">
			{achievement.en.title}
			<AchievementStatusIcon
				{scope}
				{source}
				partlyInferred={Boolean(achievement.def.impliedBy)}
				opensRules={!!(trace.impliedWhen || trace.needs)}
				onClick={() => (conditionsOpen = true)}
			/>
			{#if achievement.def.acrossCampaigns}
				<AchievementTrackingIcon kind="campaigns" />
			{/if}
			{#if achievement.def.acrossScenarios}
				<AchievementTrackingIcon kind={achievement.def.acrossScenarios} />
			{/if}
			{#if achievement.def.returnToOnly}
				<AchievementTrackingIcon kind="returnTo" />
			{/if}
			{#if achievement.def.needsCards?.length}
				<AchievementTrackingIcon kind="cards" />
			{/if}
		</div>
		<div class="text-sm text-primary-700 dark:text-primary-300">
			{@html parseArkhamMarkup(achievement.en.text)}
		</div>
		{#if listItems.length > 0}
			<ul class="mt-1.5 space-y-1">
				{#each listItems as it (it.id)}
					<li class="flex items-center gap-2 text-sm text-primary-700 dark:text-primary-300">
						<span class="text-xs text-secondary-400 dark:text-secondary-500">
							<FaIcon icon={FaIconType.CheckBox} />
						</span>
						{it.label}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</li>

{#if scope !== 'manual' || trace.impliedWhen || trace.needs}
	<Modal
		isOpen={conditionsOpen}
		onClose={() => (conditionsOpen = false)}
		title={achievement.en.title}
	>
		<div class="space-y-4 py-2 text-sm text-primary-800 dark:text-primary-200">
			{#if trace.earnedWhen || trace.items?.length}
				<div class="space-y-2">
					<p class="text-primary-600 dark:text-primary-300">
						{scope === 'extra'
							? m.campaign_achievement_modal_extra()
							: m.campaign_achievement_modal_log()}
					</p>
					{#if trace.earnedWhen}
						<RuleTree node={trace.earnedWhen} text={conditionText} />
					{/if}
					{#each trace.items ?? [] as item (item.id)}
						<div class="space-y-1">
							<p class="font-medium">{item.label}</p>
							<RuleTree node={item.node} text={conditionText} />
						</div>
					{/each}
				</div>
			{/if}
			{#if trace.impliedWhen}
				<div class="space-y-2">
					<p class="text-primary-600 dark:text-primary-300">
						{m.campaign_achievement_modal_implied()}
					</p>
					<RuleTree node={trace.impliedWhen} text={conditionText} />
				</div>
			{/if}
			{#if trace.needs}
				<div class="space-y-2">
					<p class="text-primary-600 dark:text-primary-300">
						{m.campaign_achievement_modal_needs()}
					</p>
					<RuleTree node={trace.needs} text={conditionText} />
				</div>
			{/if}
			{#if !hasRules}
				<p>{@html parseArkhamMarkup(achievement.en.text)}</p>
			{/if}
		</div>
	</Modal>
{/if}
