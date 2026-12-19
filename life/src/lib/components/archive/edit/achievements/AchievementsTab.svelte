<!--
@component
The Achievements tab: the campaign's achievements (Return-to shared ones included) grouped by
scenario in play order, campaign-wide last. Inferred ones check themselves from the live logs.
-->
<script lang="ts">
	import {
		achievementInferScope,
		achievementsFor,
		checkPrerequisite,
		evaluateAchievement,
		isCleared,
		traceAchievement,
		type AchievementDef,
		type AchievementTrace,
		type AchievementProgress,
		type CampaignLog,
		type RecordedCampaignState,
		type ResolvedAchievement
	} from '@5argon/arkham-campaign-data';
	import { SectionSeparator } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode } from '$lib/card-data';
	import { tskTrustAchievements } from '$lib/campaign/campaigns/tsk/rules';
	import { tskTrustAchievementConditions } from '$lib/campaign/campaigns/tsk/achievement-conditions';
	import AchievementRow from './AchievementRow.svelte';
	import type { AchievementTracker } from '$lib/database/document';
	import { impliedEarned } from '$lib/campaign/achievements/achievement-aggregate';
	import { winAsInvestigator, winAsTrace, wonAs } from '$lib/campaign/achievements/win-as';
	import { scenarioTitle } from '$lib/database/record-names';

	interface Props {
		log: CampaignLog;
		recorded: RecordedCampaignState;
		/** The play's investigators, by canonical code. */
		investigators: readonly string[];
		/** Manual tick keys (see `manualTickKey`). */
		manual: Set<string>;
		onToggle: (def: AchievementDef, itemId: string | undefined, earned: boolean) => void;
		/** Notes for achievements in progress, by achievement id. */
		trackers: Readonly<Record<string, AchievementTracker>>;
		onTracker: (achievementId: string, value: AchievementTracker | null) => void;
	}

	let { log, recorded, investigators, manual, onToggle, trackers, onTracker }: Props = $props();

	// TSK's `lifeInfer` Trust achievements need Extra inputs campaign-data's rules can't express.
	function progressFor(def: AchievementDef): AchievementProgress {
		if (def.lifeInfer && (def.id === 'trust_nobody' || def.id === 'trust_everybody')) {
			return {
				earned: tskTrustAchievements({
					recordedLogs: recorded.recordedLogs ?? new Set<string>(),
					crossedLogs: recorded.crossedLogs,
					scenarioChoices: recorded.scenarioChoiceValues,
					finalChaosBag: recorded.finalChaosBag,
					won: isCleared(log, recorded) === true
				})[def.id]
			};
		}
		if (winAsInvestigator(def)) return { earned: wonAs(def, log, recorded, investigators) };
		return evaluateAchievement(def, recorded);
	}

	/** Every rule of the achievement as a tree, checked against this play. TSK's Trust ones word
	 *  their own conditions, all of them needed. */
	function traceFor(def: AchievementDef): AchievementTrace {
		const conditions = def.lifeInfer ? tskTrustAchievementConditions(def.id) : [];
		if (conditions.length)
			return {
				earnedWhen: {
					kind: 'all',
					children: conditions.map((text) => ({ kind: 'leaf' as const, text }))
				}
			};
		const winAs = winAsTrace(def, log, recorded, investigators);
		if (winAs) return winAs;
		return traceAchievement(def, log, {
			state: recorded,
			cardName: (code) => cardByCode(code)?.name ?? code
		});
	}

	interface Group {
		key: string;
		title: string;
		items: ResolvedAchievement[];
	}

	const groups = $derived.by((): Group[] => {
		const all = achievementsFor(log);
		const byScenario = new Map<string, ResolvedAchievement[]>();
		const wide: ResolvedAchievement[] = [];
		for (const a of all) {
			if (a.def.scenario) {
				const arr = byScenario.get(a.def.scenario);
				if (arr) arr.push(a);
				else byScenario.set(a.def.scenario, [a]);
			} else {
				wide.push(a);
			}
		}
		const out: Group[] = [];
		for (const code of log.db.scenarios) {
			const items = byScenario.get(code);
			if (items) {
				out.push({ key: code, title: scenarioTitle(log, code), items });
				byScenario.delete(code);
			}
		}
		// Any scenario not in the ordered list (e.g. ArkhamCards numeric-prefixed ids).
		for (const [code, items] of byScenario)
			out.push({ key: code, title: scenarioTitle(log, code), items });
		if (wide.length)
			out.push({ key: '__wide', title: m.archive_ach_not_scenario_specific(), items: wide });
		return out;
	});
</script>

<div class="mt-4 max-w-xl space-y-5">
	{#each groups as group (group.key)}
		<div class="space-y-2">
			<SectionSeparator title={group.title} />
			<ul class="space-y-3">
				{#each group.items as a (a.def.id)}
					<AchievementRow
						resolved={a}
						progress={progressFor(a.def)}
						scope={achievementInferScope(a.def)}
						trace={traceFor(a.def)}
						{manual}
						prereq={a.def.requires ? checkPrerequisite(a.def, recorded) : 'ok'}
						implied={impliedEarned(a.def, recorded)}
						tracker={trackers[a.def.id]}
						onTracker={(value) => onTracker(a.def.id, value)}
						onToggle={(itemId, earned) => onToggle(a.def, itemId, earned)}
					/>
				{/each}
			</ul>
		</div>
	{:else}
		<p class="text-primary-400 dark:text-primary-500 text-sm">{m.archive_ach_none()}</p>
	{/each}
</div>
