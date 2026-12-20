import { standaloneScenarios } from '@5argon/arkham-campaign-data';
import { scenarioFromSlug } from '../lib/campaign/standalones/scenario-slug.ts';

/** The `[scenario]` segment under `/standalones/`: an official standalone scenario id from
 *  the campaign-data `side` catalogue, with hyphens between its words. Whether the subject played it
 *  is checked by the page. */
const ids = new Set(standaloneScenarios().map((s) => s.scenario));
export const match = (param: string): boolean => ids.has(scenarioFromSlug(param));
