/** Per-standalone aggregates: the bespoke numbers of one standalone scenario's page. */
import type { CampaignRecord } from '../records/campaign-record';
import { readPlay, type Play } from '../records/play';
import type { Tally } from '../utils/tally';
import { tallyCards, tallyEndings, type StandaloneRules } from './rules';

/** A standalone page's key: the catalogue it loads from (`side` for a Scenario Pack) and the scenario. */
export function standaloneKey(catalogue: string, scenario: string): string {
	return `${catalogue}.${scenario}`;
}

/** A scenario id as it reads in a URL: hyphens for underscores (`the-eternal-slumber`). */
export const scenarioSlug = (scenario: string): string => scenario.replaceAll('_', '-');
/** The scenario id a URL segment names; empty (no scenario) unless it is written with hyphens. */
export const scenarioFromSlug = (slug: string): string =>
	slug.includes('_') ? '' : slug.replaceAll('-', '_');

/** One standalone play handed to the builders: its page key and its record. */
export interface StandalonePlayRecord {
	key: string;
	rec: CampaignRecord;
}

export interface StandaloneBlobBase {
	key: string;
	plays: number;
}

export type StandaloneBuilder<T extends StandaloneBlobBase> = (
	records: readonly StandalonePlayRecord[]
) => T | null;

/** An aggregate over one standalone page's plays; null when the subject has none. */
export function defineStandaloneBuilder<T extends StandaloneBlobBase>(
	catalogue: string,
	scenario: string,
	build: (plays: Play[]) => Omit<T, keyof StandaloneBlobBase>
): StandaloneBuilder<T> {
	const key = standaloneKey(catalogue, scenario);
	return (records) => {
		const plays = records.filter((r) => r.key === key).map((r) => readPlay(r.rec));
		if (!plays.length) return null;
		return { key, plays: plays.length, ...build(plays) } as T;
	};
}

/** A standalone page's shared numbers: each ending's plays and each earnable card's. */
export interface StandalonePageBlob extends StandaloneBlobBase {
	endings: Record<string, Tally>;
	cards: Record<string, Tally>;
}

/** A page built from its rules, plus the numbers of its own that `B` declares. */
export function defineStandalonePage<B extends StandalonePageBlob = StandalonePageBlob>(
	rules: StandaloneRules,
	own?: (plays: Play[]) => Omit<B, keyof StandalonePageBlob>
): StandaloneBuilder<B> {
	return defineStandaloneBuilder<B>('side', rules.scenario, (plays) => {
		return {
			endings: tallyEndings(plays, rules),
			cards: tallyCards(plays, rules),
			...own?.(plays)
		} as Omit<B, keyof StandaloneBlobBase>;
	});
}
