import { standaloneScenarios } from '@5argon/arkham-campaign-data';
import { splitStandalonePage } from '$lib/campaign/standalones/define';

/** The `[scenario]` segment under `/standalones/pack/`: an official Scenario-Pack scenario id from
 *  the campaign-data `side` catalogue, ending in `-standalone` for the page of its Standalone Mode
 *  plays alone. Whether the subject played it is checked by the page. */
const ids = new Set(standaloneScenarios().map((s) => s.scenario));
export const match = (param: string): boolean => ids.has(splitStandalonePage(param).key);
