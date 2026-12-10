/**
 * The inverse of `stripCompiledProfile`: re-resolves every dropped English string from
 * campaign-data, using the same helpers the builders used so the text matches exactly.
 */
import {
	achievementsFor,
	getCampaignLog,
	standaloneScenarios,
	type EnAchievement
} from '@5argon/arkham-campaign-data';
import { syntheticEndingText } from '$lib/campaign/outcomes/clear-status';
import { cleanEntryText, cleanGlyphText } from '$lib/campaign/utils/entry-text';
import { resolveProfileSettings } from '$lib/campaign/profile/profile-settings';
import { familyScenarioMeta, familyScenarioNames } from '$lib/campaign/records/campaign-family';
import { scenarioName } from '$lib/campaign/records/campaign-log-source';
import { scenarioDisplayName } from '$lib/campaign/stats/scenario-xp';
import type { ProfilePayload } from '$lib/profile/profile-types';
import type { CampaignScenarios } from '$lib/campaign/stats/scenario-stats';
import type { CompiledProfile, CompiledProfileFile, LogSheets } from './compiled-profile';
import { familyName } from './record-names';

function entryText(code: string, key: string): string {
	const synthetic = syntheticEndingText(key);
	if (synthetic !== null) return synthetic;
	return cleanEntryText(getCampaignLog(code)?.en.entries?.[key]?.text ?? key);
}

function achievementEn(family: string): Map<string, EnAchievement> {
	const log = getCampaignLog(family);
	return new Map(log ? achievementsFor(log).map((a) => [a.def.id, a.en]) : []);
}

function withFamilyName<T extends { family: string }>(rows: T[]): (T & { name: string })[] {
	return rows.map((r) => ({ ...r, name: familyName(r.family) }));
}

/** Names and order span the merged Return-to catalogue, as the builder resolved them. */
function withScenarioNames(c: CompiledProfile['scenarios'][number]): CampaignScenarios {
	const names = familyScenarioNames(c.family, true);
	const orderIndex = new Map(
		familyScenarioMeta(c.family, true)
			.filter((m) => m.type === 'story')
			.map((m, i) => [m.id, i] as const)
	);
	return {
		...c,
		name: familyName(c.family),
		scenarios: c.scenarios.map((sc) => ({
			...sc,
			name: scenarioDisplayName(sc.scenario, names, orderIndex)
		}))
	};
}

/** `logSheets` is the outer file's, which a sub-profile's envelope doesn't carry. */
export function hydrateCompiledProfile(
	file: CompiledProfileFile,
	logSheets: LogSheets = file.logSheets ?? {}
): ProfilePayload {
	const { logSheetIds, ...p } = file.profile;
	const standaloneNames = new Map(standaloneScenarios().map((s) => [s.scenario, s.name]));

	return {
		...p,
		logSheets: Object.fromEntries(
			logSheetIds.flatMap((id) => (logSheets[id] ? [[id, logSheets[id]]] : []))
		),
		// A file from before solo play views has none.
		soloView: p.soloView === true,
		settings: resolveProfileSettings(p.settings),
		achievements: {
			families: p.achievements.families.map((f) => {
				const en = achievementEn(f.family);
				return {
					...f,
					name: familyName(f.family),
					achievements: f.achievements.map((a) => {
						const e = en.get(a.id);
						return {
							...a,
							title: e?.title ?? a.id,
							text: e ? cleanGlyphText(e.text) : a.id,
							items: a.items?.map((it) => ({ ...it, label: e?.items?.[it.id] ?? it.id }))
						};
					})
				};
			})
		},
		clearGrid: withFamilyName(p.clearGrid),
		winLossRecord: withFamilyName(p.winLossRecord),
		endings: p.endings.map((e) => ({
			...e,
			name: familyName(e.family),
			endings: e.endings.map((x) => ({ ...x, text: entryText(e.family, x.key) }))
		})),
		scenarios: p.scenarios.map(withScenarioNames),
		scenariosFromLog: p.scenariosFromLog.map(withScenarioNames),
		standaloneUsage: p.standaloneUsage.map((s) => ({
			...s,
			name: familyName(s.family),
			standalones: s.standalones.map((sa) => ({
				...sa,
				name: standaloneNames.get(sa.scenario) ?? sa.scenario
			}))
		})),
		standalones: p.standalones.map((s) => ({
			...s,
			name: scenarioName(s.catalogueCode, s.scenario)
		})),
		standaloneModeOnly: p.standaloneModeOnly.map((s) => ({
			...s,
			name: scenarioName(s.catalogueCode, s.scenario)
		})),
		standaloneModeOnlyBespoke: p.standaloneModeOnlyBespoke
	};
}
