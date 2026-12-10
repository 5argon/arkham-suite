<!-- @component One villager: the best relationship level, every milestone of theirs lit once reached, and the scenarios they were met in. -->
<script lang="ts">
	import { FHV_VILLAGERS, fhvVillagerName, type CampaignFhv } from '$lib/campaign/campaigns/fhv';
	import { logText, portraitUrl, scenarioName } from '$lib/campaign/records/campaign-log-source';
	import type { Tally } from '$lib/campaign/utils/tally';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		BIG_NUMBER,
		CardThumb,
		OutcomeList,
		ScenarioSetIcon,
		SectionLabel,
		TimesCount,
		WidgetEmpty,
		type OutcomeItem
	} from '$lib/components/profile/_primitives';
	import { scenarioIconSet } from '$lib/components/profile/_primitives/ScenarioSetIcon.svelte';
	import * as m from '$lib/paraglide/messages.js';

	let {
		blob: fhv,
		ctx,
		villager
	}: CampaignWidgetProps<CampaignFhv> & { villager: string } = $props();

	const def = $derived(FHV_VILLAGERS.find((v) => v.id === villager));
	const t = $derived(fhv?.villagers[villager]);

	const note = (label: string, tally: Tally | undefined, scenario: string): OutcomeItem => ({
		label,
		hit: (tally?.total ?? 0) > 0,
		tally,
		note: scenarioName('fhv', scenario),
		noteScenario: scenario
	});
	const milestones = $derived(
		(def?.milestones ?? []).map((ms) =>
			note(logText('fhv', `${villager}.${ms.id}`), t?.milestones[ms.id], ms.scenario)
		)
	);
	/** Notes about Mother Rachel and Simeon that sit outside their own log section. */
	const storyNotes = $derived.by((): OutcomeItem[] => {
		const hollow = fhv?.scenarios.the_twisted_hollow ?? {};
		const evening = fhv?.finalEvening;
		const fromLog = (key: string, tally: Tally | undefined, scenario: string) =>
			note(logText('fhv', key), tally, scenario);
		if (villager === 'rachel')
			return [
				fromLog(
					'mother_rachel_showed_the_way',
					hollow['campaign_notes.mother_rachel_showed_the_way'],
					'the_twisted_hollow'
				),
				fromLog('lost_the_path', hollow['campaign_notes.lost_the_path'], 'the_twisted_hollow'),
				fromLog('believed', evening?.believed, 'the_final_evening'),
				fromLog('lied_to_mother_rachel', evening?.lied, 'the_final_evening')
			];
		if (villager === 'simeon')
			return [
				fromLog('the_vale_is_full_of_fireworks', evening?.fireworks, 'dawn_of_the_final_day')
			];
		return [];
	});

	const recorded = $derived(
		!!t &&
			(t.maxScore !== null ||
				milestones.some((ms) => ms.hit) ||
				t.saved.total > 0 ||
				(t.metIn.length > 0 && !ctx.logOnly))
	);
</script>

{#if def && t && recorded}
	<div class="flex gap-3">
		<CardThumb
			src={portraitUrl('fhv', villager)}
			alt={fhvVillagerName(villager)}
			size="h-24 w-20"
			objectTop
		/>
		<div class="flex-1">
			<div class="mb-2 flex flex-wrap items-baseline gap-x-1.5 gap-y-1">
				<span class={BIG_NUMBER.md}>{t.maxScore ?? 0}</span>
				<span class="text-primary-400 text-sm">/ {def.max} · {m.campaign_fhv_relationship()}</span>
				{#if t.saved.total > 0}
					<span class="text-rogue-600 dark:text-rogue-400 ml-1 text-xs font-medium"
						>{m.campaign_fhv_saved()}</span
					>
				{/if}
			</div>
			<OutcomeList items={milestones} size="text-xs" />
			{#if storyNotes.length}
				<div class="border-primary-200 dark:border-primary-700 mt-2 border-t pt-1.5">
					<OutcomeList items={storyNotes} size="text-xs" />
				</div>
			{/if}
			{#if t.metIn.length && !ctx.logOnly}
				<div class="border-primary-200 dark:border-primary-700 mt-2 border-t pt-1.5">
					<SectionLabel>{m.campaign_fhv_villager_met_in()}</SectionLabel>
					<ul class="flex flex-wrap gap-x-3 gap-y-1 text-xs">
						{#each t.metIn as s (s.scenario)}
							<li class="flex items-center gap-1">
								{#if scenarioIconSet(s.scenario)}
									<span class="text-primary-600 dark:text-primary-300"
										><ScenarioSetIcon scenarioId={s.scenario} /></span
									>
								{/if}
								<span class="text-black dark:text-white">{scenarioName('fhv', s.scenario)}</span>
								<TimesCount
									tally={s.plays}
									label="{fhvVillagerName(villager)} · {scenarioName('fhv', s.scenario)}"
								/>
							</li>
						{/each}
					</ul>
				</div>
			{/if}
		</div>
	</div>
{:else}
	<WidgetEmpty>{m.campaign_fhv_villager_empty()}</WidgetEmpty>
{/if}
