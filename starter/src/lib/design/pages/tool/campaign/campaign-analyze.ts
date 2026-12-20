import {
	type Campaign,
	type EncounterSet,
	isEncounterSetWithModification,
	type Scenario
} from '$lib/core/campaign';
import { getEncounterSetFlag } from '$lib/utility/encounter-set-flag';
import {
	type Campaign as KohakuCampaign,
	type EncounterSet as KohakuEncounterSet,
	type RefractionDetails,
	type Scenario as KohakuScenario,
	encounterSet,
	getScenarioData,
	specialOrderingEncounterSets
} from '@5argon/arkham-kohaku';
import { u } from '@5argon/arkham-string';

export function findCoreEncounters(c: Campaign, kohakuCampaign: KohakuCampaign): EncounterSet[] {
	return findUniqueEncounters(c).filter((x) => {
		return getEncounterSetFlag(x.kohakuEncounterSet, kohakuCampaign) === 'core';
	});
}

export function findUniqueScenarios(c: Campaign): Scenario[] {
	const unique = new Set<Scenario>();
	c.scenarios.forEach((x) => {
		unique.add(x);
	});
	return Array.from(unique).sort((a, b) => {
		const aData = getScenarioData(a.kohakuScenario);
		const bData = getScenarioData(b.kohakuScenario);
		return aData.index - bData.index;
	});
}

export function findUniqueEncounters(c: Campaign): EncounterSet[] {
	const encounterSets = c.scenarios.flatMap((x) => mergeEncounters(x));
	const unique = new Set<EncounterSet>();
	encounterSets.forEach((x) => {
		unique.add(x);
	});
	return Array.from(unique);
}

export function mergeEncounters(s: Scenario | null): EncounterSet[] {
	if (s === null) {
		return [];
	}
	const es = new Set<EncounterSet>();
	s.setups.forEach((setup) => {
		setup.shuffles.forEach((x) => {
			if (isEncounterSetWithModification(x)) {
				es.add(x.encounterSet);
			} else {
				es.add(x);
			}
		});
		if (setup.remaining !== undefined) {
			setup.remaining.forEach((x) => {
				if (isEncounterSetWithModification(x)) {
					es.add(x.encounterSet);
				} else {
					es.add(x);
				}
			});
		}
	});
	return Array.from(es);
}

/**
 * Whether a scenario-specific refraction applies to a scenario of its own campaign, given the
 * encounter sets in that scenario's setup. A refraction that names an encounter set (one part
 * of a multi-part scenario) needs that set in the setup.
 */
export function refractionMatchesScenario(
	details: RefractionDetails,
	scenario: KohakuScenario,
	encounterSets: KohakuEncounterSet[]
): boolean {
	return (
		details.scenario === scenario &&
		(details.encounterSet === undefined || encounterSets.includes(details.encounterSet))
	);
}

/**
 * Scenario-specific sets (Return To ones first), common, Return To common, then core. Within each,
 * the ones with a special order come first, then the rest by English name.
 */
export function sortEncounterSetsByGroup(
	es: EncounterSet[],
	kohakuCampaign: KohakuCampaign
): EncounterSet[] {
	const sorted = [...es];
	sorted.sort((a, b) => {
		const aFlag = getEncounterSetFlag(a.kohakuEncounterSet, kohakuCampaign);
		const bFlag = getEncounterSetFlag(b.kohakuEncounterSet, kohakuCampaign);

		function getGroupScore(
			flag: ReturnType<typeof getEncounterSetFlag>,
			encounterSetObj: EncounterSet
		): number {
			if (flag === 'scenario') {
				return encounterSet.isReturnToEncounterSet(encounterSetObj.kohakuEncounterSet) ? 0 : 1;
			}
			if (flag === undefined) return 2; // Common
			if (flag === 'return-to') return 3;
			if (flag === 'core') return 4;
			return 5;
		}

		const scoreA = getGroupScore(aFlag, a);
		const scoreB = getGroupScore(bFlag, b);

		if (scoreA !== scoreB) {
			return scoreA - scoreB;
		}

		const aIndexInSpecial = specialOrderingEncounterSets.indexOf(a.kohakuEncounterSet);
		const bIndexInSpecial = specialOrderingEncounterSets.indexOf(b.kohakuEncounterSet);

		const aIsSpecial = aIndexInSpecial !== -1;
		const bIsSpecial = bIndexInSpecial !== -1;

		if (aIsSpecial && bIsSpecial) {
			return aIndexInSpecial - bIndexInSpecial;
		}

		if (aIsSpecial && !bIsSpecial) {
			return -1;
		}

		if (!aIsSpecial && bIsSpecial) {
			return 1;
		}

		const nameA = u.encounterSetName(a.kohakuEncounterSet);
		const nameB = u.encounterSetName(b.kohakuEncounterSet);
		return nameA.localeCompare(nameB);
	});
	return sorted;
}

export function sortEncounters(es: EncounterSet[]): EncounterSet[] {
	const sorted = [...es];
	sorted.sort((a, b) => sortEncountersScore(a, b));
	return sorted;
}

export function sortEncountersScore(a: EncounterSet, b: EncounterSet): number {
	const nameA = u.encounterSetName(a.kohakuEncounterSet);
	const nameB = u.encounterSetName(b.kohakuEncounterSet);
	return nameA.localeCompare(nameB);
}

export function makeLongScenarioName(s: Scenario): string {
	const scenarioData = getScenarioData(s.kohakuScenario);
	const name = s.overrideName ?? u.encounterSetName(scenarioData.representativeSet);
	return s.shortName !== undefined ? `(${s.shortName}) ${name}` : name;
}
