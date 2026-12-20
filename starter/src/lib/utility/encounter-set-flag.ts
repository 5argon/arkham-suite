import {
	type Campaign,
	convert,
	type EncounterSet,
	encounterSet,
	productCoreSets
} from '@5argon/arkham-kohaku';

export type EncounterSetFlag = 'core' | 'return-to' | 'scenario';

/**
 * @param campaign On the page of a core campaign, the core sets named after its scenarios count as
 * scenario sets.
 */
export function getEncounterSetFlag(
	encounterSetEnum: EncounterSet,
	campaign?: Campaign
): EncounterSetFlag | undefined {
	if (encounterSet.isReturnToCommonEncounterSet(encounterSetEnum)) {
		return 'return-to';
	}
	if (encounterSet.isScenarioExclusiveEncounterSet(encounterSetEnum)) {
		return 'scenario';
	}

	if (campaign && encounterSet.isCoreScenarioNameEncounterSet(encounterSetEnum)) {
		const campaignProduct = convert.campaignToProduct(campaign);
		if (productCoreSets.includes(campaignProduct)) {
			return 'scenario';
		}
	}

	if (encounterSet.isCoreEncounterSet(encounterSetEnum)) {
		return 'core';
	}
	return undefined;
}
