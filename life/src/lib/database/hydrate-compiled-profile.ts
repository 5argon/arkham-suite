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
import {
	achievementFamilyOf,
	baseFamilyOf,
	familyScenarioMeta,
	familyScenarioNames,
	returnToCodeFor
} from '$lib/campaign/records/campaign-family';
import { GROUPED_CAMPAIGNS } from '$lib/campaign/utils/campaign-group';
import { scenarioName } from '$lib/campaign/records/campaign-log-source';
import { scenarioDisplayName } from '$lib/campaign/stats/scenario-xp';
import type { ProfilePayload } from '$lib/profile/profile-types';
import type { CampaignScenarios } from '$lib/campaign/stats/scenario-stats';
import type { CompiledProfile, CompiledProfileFile, LogSheets } from './compiled-profile';
import { familyName } from './record-names';

function entryText(code: string, key: string): string {
	const synthetic = syntheticEndingText(key);
	if (synthetic !== null) return synthetic;
	// A combined Return-to play's ending can be one only the Return-to box has.
	const returnTo = returnToCodeFor(code);
	const text =
		getCampaignLog(code)?.en.entries?.[key]?.text ??
		(returnTo ? getCampaignLog(returnTo)?.en.entries?.[key]?.text : undefined);
	return cleanEntryText(text ?? key);
}

/** Each family's achievement text, a Return-to box's own included under its base campaign for a
 *  profile that combines them. Where both list one, the longer item list wins, as the builder chose. */
const ACHIEVEMENT_EN = (() => {
	const out = new Map<string, Map<string, { en: EnAchievement; items: number }>>();
	const add = (family: string, id: string, en: EnAchievement, items: number) => {
		const map = out.get(family) ?? new Map<string, { en: EnAchievement; items: number }>();
		out.set(family, map);
		const seen = map.get(id);
		if (!seen || items > seen.items) map.set(id, { en, items });
	};
	for (const campaign of GROUPED_CAMPAIGNS) {
		const log = getCampaignLog(campaign);
		if (!log) continue;
		for (const a of achievementsFor(log)) {
			const items = a.def.items?.length ?? 0;
			add(achievementFamilyOf(log, a.def.family), a.def.id, a.en, items);
			add(baseFamilyOf(log), a.def.id, a.en, items);
		}
	}
	return out;
})();

function achievementEn(family: string): Map<string, EnAchievement> {
	return new Map([...(ACHIEVEMENT_EN.get(family) ?? [])].map(([id, v]) => [id, v.en]));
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
		// A format 6 file or older has no Log-only rewards: its rewards serve both.
		rewardsFromLog: p.rewardsFromLog ?? p.rewards,
		// A file from before format 10 has no Major League Arkham seasons.
		majorLeagueArkham: p.majorLeagueArkham ?? [],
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
