/** The icons a profile's pages can draw, as their loaders: each is a file of its own, loaded the first
 *  time it is drawn. */
import { EncounterSet, Scenario, StandaloneScenario } from '@5argon/arkham-kohaku';
import {
	availableCampaignLogCodes,
	getCampaignLog,
	playableScenarios
} from '@5argon/arkham-campaign-data';
import {
	chaosTokenIcons,
	encounterSetIcons,
	inlineIcons,
	productIcons,
	sealedOutlineIcons,
	type IconLoader
} from '@5argon/arkham-life-ui';
import { scenarioRepresentativeSet } from '$lib/campaign/utils/standalone-scenarios';

/** The encounter sets that stand for a scenario. The other sets never show on a profile, and all of
 *  them together are most of what every icon weighs. */
export function scenarioSets(): Set<EncounterSet> {
	const recorded = availableCampaignLogCodes().flatMap((code) => {
		const log = getCampaignLog(code);
		return log ? playableScenarios(log) : [];
	});
	const ids = [...Object.values(Scenario), ...Object.values(StandaloneScenario), ...recorded];
	return new Set(ids.map(scenarioRepresentativeSet).filter((set) => set !== null));
}

/** Those most pages draw first. */
export function profileIcons(withCampaigns: boolean): IconLoader[] {
	return [
		...Object.values(inlineIcons),
		...Object.values(productIcons),
		...Object.values(chaosTokenIcons).flatMap((token) => Object.values(token)),
		...Object.values(sealedOutlineIcons),
		...(withCampaigns ? [...scenarioSets()].map((set) => encounterSetIcons[set]) : [])
	].filter((load) => load !== null);
}
