import type { CampaignLog } from '@5argon/arkham-campaign-data';
import {
	ChaosToken,
	EncounterSet as KohakuEncounterSet,
	Scenario as KohakuScenario
} from '@5argon/arkham-kohaku';

export interface EncounterSet {
	count: number;
	kohakuEncounterSet: KohakuEncounterSet;
}

export interface Campaign {
	scenarios: Scenario[];
	commonEncounterSets?: EncounterSet[];
	startingChaosBag?: PerDifficultySettings<ChaosToken[]>;
}

export interface Scenario {
	kohakuScenario: KohakuScenario;
	shortName?: string;
	overrideName?: string;
	/**
	 * The version id (campaign-data's `version` choice) of the Standalone Mode Instructions this
	 * entry shows, for a scenario whose guide prints them per version and lists here once per version.
	 */
	standaloneVersion?: string;

	setups: ScenarioSetup[];
	commonSetup?: ScenarioSetupSub;

	extraInfo?: {
		front?: ExtraInfo[];
		back?: ExtraInfo[];
	};
}

export interface ExtraInfo {
	heading?: string;
	paragraph?: string;
	bullets?: string[];
	image?: string;
}

export type ScenarioSetup = {
	name?: string;
	shuffles: EncounterSetItem[];
	remaining?: EncounterSetItem[];
	/**
	 * The starting encounter deck count can still change during setup (campaign log, player count,
	 * cards drawn out of the deck), so it is shown with an asterisk. Explain how in a note.
	 */
	asteriskCount?: boolean;
} & ScenarioSetupSub;

export interface ScenarioSetupSub {
	addBasicWeakness?: AdditionalWeakness[];
	addChaosToken?: ChaosToken[];
	addChaosTokenPerDifficulty?: PerDifficultySettings<ChaosToken[]>;
	/** Chaos tokens added only under a condition, each shown with its condition as small text. */
	addChaosTokenConditional?: ConditionalChaosTokens[];
	/** Doom placed on the agenda during setup. Rows add up. */
	startingDoom?: StartingDoom[];
	notes?: ScenarioNote[];
	specialGather?: EncounterSetItem[];
}

export interface ConditionalChaosTokens {
	/** Markdown, e.g. 'If *you have accepted your fate*' (campaign log text in italics). */
	condition: string;
	tokens: ChaosToken[];
}

export interface StartingDoom {
	/** Markdown, e.g. '1 [per_investigator]', or '+1' for a row that adds under a condition. */
	amount: string;
	/** Markdown, e.g. 'If *the investigators were delayed on their way to Dunwich*'. */
	condition?: string;
}

export interface ScenarioNote {
	encounterSet?: EncounterSet;
	what: string;
	topic?: string;
}

export interface AdditionalWeakness {
	trait: string;
}

export type EncounterSetItem = EncounterSet | EncounterSetWithModification;

export interface EncounterSetWithModification {
	encounterSet: EncounterSet;
	overwriteCount?: number;
	what?: string[];
}

export function isEncounterSetWithModification(
	e: EncounterSetItem
): e is EncounterSetWithModification {
	return 'encounterSet' in e;
}

export function getEncounterInsideItem(e: EncounterSetItem) {
	if (isEncounterSetWithModification(e)) {
		return e.encounterSet;
	} else {
		return e;
	}
}

export interface PerDifficultySettings<T> {
	easy?: T;
	standard?: T;
	hard?: T;
	expert?: T;
}

/** What `campaign-data` has on a campaign, sent by its page's server side as the data of all is big. */
export interface CampaignLogs {
	log: CampaignLog | undefined;
	/** The campaign's that a Return To campaign revisits. */
	originalLog: CampaignLog | undefined;
	/** The cards its achievements name, by code. */
	cardNames: Record<string, string>;
}
