/**
 * Which achievements a plan earns (`guaranteed`), or sets up for the table to earn (`in_session`),
 * by each one's `detect` rule.
 */

import { achievements as achievementList, achievementName } from '../data/load.js';
import type { AchievementDetect, CampaignState, EarnedAchievement } from '../types.js';
import type { SimStep } from './simulate.js';
import type { FinalePrediction } from './trial.js';

function label(id: string): { id: string; params: Record<string, string | number> } {
	return { id: 'achievement_name', params: { name: achievementName(id) } };
}

function playedFile(steps: SimStep[], fileCode: string, maxEntryTime?: number): boolean {
	return steps.some((s) => !s.travelOnly && s.fileCode === fileCode && (maxEntryTime === undefined || s.entryTime <= maxEntryTime));
}

function choseOption(steps: SimStep[], fileCode: string, optionId: string): boolean {
	return steps.some((s) => s.fileCode === fileCode && s.chosen.some((c) => c.option.id === optionId));
}

export function evaluateAchievements(steps: SimStep[], finalState: CampaignState, finale: FinalePrediction): EarnedAchievement[] {
	const playStops = steps.filter((s) => !s.travelOnly);
	const visitedLocations = new Set(playStops.map((s) => s.location));
	const out: EarnedAchievement[] = [];

	for (const ach of achievementList()) {
		if (ach.planning === false) continue;
		const d: AchievementDetect = ach.detect;
		const push = (status: 'guaranteed' | 'in_session') => out.push({ id: ach.id, label: label(ach.id), status });
		const sessioned = (cond: boolean, inSession?: boolean) => {
			if (cond) push(inSession ? 'in_session' : 'guaranteed');
		};

		switch (d.kind) {
			case 'visitFile':
				sessioned(playedFile(playStops, d.fileCode, d.maxEntryTime), d.inSession);
				break;
			case 'resolution':
				sessioned(choseOption(playStops, d.fileCode, d.optionId), d.inSession);
				break;
			case 'version':
				if (choseOption(playStops, d.fileCode, d.optionId)) push('in_session');
				break;
			case 'finaleJudgment':
				if (finale.judgment === d.judgmentId) push(d.inSession ? 'in_session' : 'guaranteed');
				break;
			case 'timeCap':
				if (finalState.timePassed <= d.maxTime) push('guaranteed');
				break;
			case 'chaos': {
				const have = d.token === 'tablet' ? finalState.tablet : finalState.elderThing;
				if (have >= d.count) push('in_session');
				break;
			}
			case 'epilogue':
				if (finale.epilogue === d.optionId) push('guaranteed');
				break;
			case 'visitLocations':
				if (d.locationIds.every((l) => visitedLocations.has(l))) push('guaranteed');
				break;
			case 'tableFeat':
			case 'allKeys':
			case 'difficulty':
				break;
		}
	}

	return out.sort((a, b) => (a.status === b.status ? 0 : a.status === 'guaranteed' ? -1 : 1) || (a.id < b.id ? -1 : 1));
}
