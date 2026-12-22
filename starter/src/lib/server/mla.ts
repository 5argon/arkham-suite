import {
	type EncounterSet,
	getScenarioData,
	type Product,
	productEncounterSetsMap,
	productToStandaloneScenarios,
	type Scenario,
	StandaloneScenario,
	standaloneScenarioRepresentativeSet
} from '@5argon/arkham-kohaku';
import { type MlaClass, type MlaMatch, type MlaSeason, mlaSeasons } from '@5argon/arkham-mla';
import { u as stringUtils } from '@5argon/arkham-string';

/**
 * Only a finished season is on the site, so every round can be replayed with its real rules.
 */
function finishedSeasons(): MlaSeason[] {
	return mlaSeasons().filter((season) => season.db.status === 'finished');
}

export function mlaSeasonHref(season: number): string {
	return `/mla/s${season}`;
}

/**
 * The season a URL names, like `s1`.
 */
export function mlaSeasonFromParam(param: string): MlaSeason | undefined {
	const found = /^s(\d+)$/.exec(param);
	return found
		? finishedSeasons().find((season) => season.db.season === Number(found[1]))
		: undefined;
}

export function mlaSeasonEntries(): { season: string }[] {
	return finishedSeasons().map((season) => ({ season: `s${season.db.season}` }));
}

export interface MlaSeasonSummary {
	number: number;
	start: string;
	end: string;
}

export function mlaSeasonSummaries(): MlaSeasonSummary[] {
	return finishedSeasons().map(({ db }) => ({ number: db.season, start: db.start, end: db.end }));
}

const standaloneScenarios = new Set<string>(Object.values(StandaloneScenario));

/**
 * The Guardians of the Abyss scenarios would share their product's picture: each has its own, as on
 * arkham.life.
 */
const standaloneArt: Partial<Record<StandaloneScenario, string>> = {
	[StandaloneScenario.GuardiansEternalSlumber]: '/image/mla/the-eternal-slumber.webp',
	[StandaloneScenario.GuardiansNightsUsurper]: '/image/mla/the-nights-usurper.webp'
};

function scenarioInfo(scenario: MlaMatch['scenario']): {
	name: string;
	product?: Product;
	art?: string;
	encounterSet?: EncounterSet;
} {
	if (standaloneScenarios.has(scenario)) {
		const standalone = scenario as StandaloneScenario;
		const entries = Object.entries(productToStandaloneScenarios) as [
			Product,
			StandaloneScenario[]
		][];
		const set = standaloneScenarioRepresentativeSet[standalone];
		return {
			name: stringUtils.encounterSetName(set),
			product: entries.find(([, scenarios]) => scenarios.includes(standalone))?.[0],
			art: standaloneArt[standalone],
			encounterSet: set
		};
	}
	const set = getScenarioData(scenario as Scenario).representativeSet;
	const entries = Object.entries(productEncounterSetsMap) as [Product, EncounterSet[]][];
	return {
		name: stringUtils.encounterSetName(set),
		product: entries.find(([, sets]) => sets.includes(set))?.[0]
	};
}

export interface MlaMetricView {
	id: string;
	name: string;
	description: string;
	/**
	 * A secret objective's own name, kept behind a button.
	 */
	secretName?: string;
	/**
	 * What each class does to score, under the class challenge.
	 */
	classChallenges?: { cardClass: MlaClass; text: string }[];
}

export interface MlaRoundView {
	id: string;
	name: string;
	scenarioName: string;
	product?: Product;
	/**
	 * The scenario's own picture, used instead of its product's.
	 */
	art?: string;
	/**
	 * A standalone scenario's own icon, shown instead of its product's.
	 */
	encounterSet?: EncounterSet;
	xp: number;
	timeLimitMinutes?: number;
	metrics: MlaMetricView[];
	/**
	 * Names of the metrics that break a tie, in order.
	 */
	tiebreakers: string[];
	cardChanges: string[];
}

export interface MlaStageView {
	id: string;
	name: string;
	rounds: MlaRoundView[];
}

export function mlaStageViews({ db, en }: MlaSeason): MlaStageView[] {
	const matchOrder = db.matches.map((match) => match.id);
	const round = (match: MlaMatch): MlaRoundView => {
		const text = en.matches[match.id];
		const metricName = (id: string) => text.metrics[id]?.name ?? id;
		const order = matchOrder.indexOf(match.id);
		const scenario = scenarioInfo(match.scenario);
		return {
			id: match.id,
			name: text.name,
			scenarioName: scenario.name,
			product: scenario.product,
			art: scenario.art,
			encounterSet: scenario.encounterSet,
			xp: match.xp,
			timeLimitMinutes: match.timeLimitMinutes,
			metrics: match.metrics.map((metric) => ({
				id: metric.id,
				name: text.metrics[metric.id].name,
				description: text.metrics[metric.id].description,
				secretName: text.metrics[metric.id].secretName,
				classChallenges:
					metric.kind === 'class_challenge'
						? db.classChallenges.map((challenge) => ({
								cardClass: challenge.class,
								text: en.classChallenges[
									challenge.overrides?.find((o) => o.matches.includes(match.id))?.id ??
										challenge.class
								]
							}))
						: undefined
			})),
			tiebreakers: (match.tiebreakers ?? []).map(metricName),
			cardChanges: db.cardChanges
				.filter((change) => order >= matchOrder.indexOf(change.fromMatch))
				.map((change) => en.cardChanges[change.id])
		};
	};
	return db.stages.map((stage) => ({
		id: stage.id,
		name: en.stages[stage.id].name,
		rounds: db.matches.filter((match) => match.stage === stage.id).map(round)
	}));
}

export interface MlaInvestigatorView {
	code: string;
	cardClass: MlaClass;
	/**
	 * The fixed basic weaknesses, each with the stages it is used in. No stages means every round.
	 */
	weaknesses: { code: string; stages: string[] }[];
}

export function mlaInvestigatorViews({ db, en }: MlaSeason): MlaInvestigatorView[] {
	const stageOf = new Map(db.matches.map((match) => [match.id, match.stage]));
	return db.investigators.map((investigator) => ({
		code: investigator.code,
		cardClass: investigator.class,
		weaknesses: investigator.basicWeakness.map((rule) => ({
			code: rule.code,
			stages: [...new Set((rule.matches ?? []).map((id) => stageOf.get(id)!))].map(
				(stage) => en.stages[stage].name
			)
		}))
	}));
}
