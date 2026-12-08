import { standaloneScenarios } from '@5argon/arkham-campaign-data';
import { scenarioFromSlug } from '$lib/campaign/standalones/define';

/** The `[scenario]` segment under `/standalones/pack/`: an official Scenario-Pack scenario id from
 *  the campaign-data `side` catalogue, with hyphens (or underscores) between its words. Whether the
 *  subject played it is checked by the page. */
const ids = new Set(standaloneScenarios().map((s) => s.scenario));
export const match = (param: string): boolean => ids.has(scenarioFromSlug(param));
