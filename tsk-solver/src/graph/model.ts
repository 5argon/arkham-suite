/**
 * What can be played at a location, the decisions in it, and how the player's choices and the
 * game's own branches resolve into a list of options.
 */

import { getFile, getLocation, sideStoryForLocation } from '../data/load.js';
import type { CampaignState, Condition, DecisionId, DecisionType, FileCode, FileKind, KeyId, LogicDecision, LogicFile, LogicOption, NodeId, OptionId } from '../types.js';
import { evalCondition } from './conditions.js';

export interface PlayableFile {
	/** `5-A`, or a side story's product id. */
	fileCode: FileCode;
	location: NodeId;
	kind: FileKind | 'sideStory';
	isSideStory: boolean;
	keyAtStake?: KeyId;
}

export function playableFilesAt(location: NodeId): PlayableFile[] {
	const out: PlayableFile[] = [];
	const loc = getLocation(location);
	for (const fc of loc.fileCodes) {
		const f = getFile(fc);
		if (!f) continue;
		out.push({ fileCode: fc, location, kind: f.kind, isSideStory: false, keyAtStake: f.keyAtStakeId });
	}
	const side = sideStoryForLocation(location);
	if (side) {
		for (const p of side.products) {
			out.push({ fileCode: p.id, location, kind: 'sideStory', isSideStory: true, keyAtStake: side.grantsKeyId });
		}
	}
	return out;
}

// --- decisions --------------------------------------------------------------

/** Without the finale's vote and judgment tables. */
export function applicableDecisions(file: LogicFile): LogicDecision[] {
	return file.decisions.filter((d) => d.decisionType !== 'vote_outcome');
}

/**
 * A file playable at several locations (Quid Pro Quo) has a decision per location, with the
 * location in its id.
 */
function decisionLocation(file: LogicFile, decisionId: DecisionId): NodeId | undefined {
	if (file.locationIds.length <= 1) return undefined;
	const id = decisionId.toLowerCase();
	for (const lid of file.locationIds) if (id.includes(lid.toLowerCase())) return lid;
	return undefined;
}
export function decisionAppliesAt(file: LogicFile, decisionId: DecisionId, location: NodeId | undefined): boolean {
	if (!location) return true;
	const dl = decisionLocation(file, decisionId);
	return dl === undefined || dl === location;
}

/** The choices the player makes. */
export function selectableDecisions(fileCode: FileCode, location?: NodeId): LogicDecision[] {
	const f = getFile(fileCode);
	if (!f) return [];
	return f.decisions.filter((d) => d.selectable && decisionAppliesAt(f, d.decisionId, location));
}

/** Without those whose `appliesIf` fails on the earlier choices. */
export function visibleSelectableDecisions(fileCode: FileCode, choices: Record<DecisionId, OptionId>, state: CampaignState, entryTime: number, location?: NodeId): LogicDecision[] {
	const f = getFile(fileCode);
	if (!f) return [];
	let running: CampaignState = { ...state, timePassed: entryTime };
	const out: LogicDecision[] = [];
	for (const d of applicableDecisions(f)) {
		if (!decisionAppliesAt(f, d.decisionId, location)) continue;
		if (d.appliesIf && !evalCondition(d.appliesIf, running)) continue;
		if (d.selectable) out.push(d);
		const option = d.selectable ? pickSelectable(d, choices) : autoResolve(d, running);
		if (option) running = thread(running, option);
	}
	return out;
}

/** The player has nothing to choose. */
export function isAutoFile(fileCode: FileCode): boolean {
	const f = getFile(fileCode);
	if (!f) return false;
	const applicable = applicableDecisions(f);
	return applicable.length > 0 && applicable.every((d) => !d.selectable);
}

export function optionsForDecision(fileCode: FileCode, decisionId: DecisionId): LogicOption[] {
	const f = getFile(fileCode);
	const d = f?.decisions.find((x) => x.decisionId === decisionId);
	return d ? d.options.filter((o) => o.selectable) : [];
}

/** The first one. */
export function defaultOptionId(fileCode: FileCode, decisionId: DecisionId): OptionId | undefined {
	return optionsForDecision(fileCode, decisionId)[0]?.id;
}

// --- choice resolution ------------------------------------------------------

/**
 * A branch that didn't happen, to show what else could have. `conditionHolds` can be true: the
 * first branch that holds wins.
 */
export interface BranchAlternative {
	option: LogicOption;
	conditionHolds: boolean;
}

export interface ChosenOption {
	decisionId: DecisionId;
	decisionType: DecisionType;
	option: LogicOption;
	/** Picked by the player, not by the game. */
	selectable: boolean;
	/** For a `conditional_outcome` the game decided. */
	alternatives?: BranchAlternative[];
}

/** Why a chosen resolution can't be reached. */
export interface GateViolation {
	decisionId: DecisionId;
	option: LogicOption;
	/** Its `requires` isn't met, or the version played can't reach it. */
	reason: 'requires' | 'version';
	requires?: Condition | null;
	version?: OptionId;
}

export interface FileResolution {
	chosen: ChosenOption[];
	gates: GateViolation[];
}

/** The first option whose condition holds, else the default. */
function autoResolve(d: LogicDecision, state: CampaignState): LogicOption | undefined {
	return (
		d.options.find((o) => o.conditionLogic && o.conditionLogic.default !== true && evalCondition(o.conditionLogic, state)) ??
		d.options.find((o) => o.conditionLogic?.default === true) ??
		d.options.find((o) => !o.conditionLogic) ??
		d.options[0]
	);
}

/** The state after an option, as far as later conditions read it. */
function thread(state: CampaignState, option: LogicOption): CampaignState {
	const recorded = new Set(state.recorded);
	const tallies = new Map(state.tallies);
	const chosenOptions = new Set(state.chosenOptions);
	chosenOptions.add(option.id);
	for (const e of option.effects) {
		if (e.type === 'record') recorded.add(e.entryId);
		else if (e.type === 'crossOff') recorded.delete(e.entryId);
		else if (e.type === 'tally') tallies.set(e.entryId, (tallies.get(e.entryId) ?? 0) + e.delta);
	}
	return { ...state, recorded, tallies, chosenOptions };
}

/** The player's choice, else the first one. */
function pickSelectable(d: LogicDecision, choices: Record<DecisionId, OptionId>): LogicOption | undefined {
	const picked = choices[d.decisionId];
	return (picked ? d.options.find((o) => o.id === picked) : undefined) ?? d.options.find((o) => o.selectable) ?? d.options[0];
}

function reachableInVersion(option: LogicOption, gates: boolean, version: OptionId | undefined): boolean {
	if (!gates || !option.reachableInVersions?.length) return true;
	return version !== undefined && option.reachableInVersions.includes(version);
}

/**
 * Resolves the file's decisions in order, each seeing the ones before it. `entryTime` is the clock
 * on arrival. Without the finale's vote tables.
 */
export function resolveFile(file: LogicFile, choices: Record<DecisionId, OptionId>, state: CampaignState, entryTime: number, location?: NodeId): FileResolution {
	const chosen: ChosenOption[] = [];
	const gates: GateViolation[] = [];
	let running: CampaignState = { ...state, timePassed: entryTime };
	let version: OptionId | undefined;
	let gatesResolutions = false;

	for (const d of applicableDecisions(file)) {
		if (!decisionAppliesAt(file, d.decisionId, location)) continue;
		if (d.appliesIf && !evalCondition(d.appliesIf, running)) continue; // decision gated off by an earlier choice
		const option = d.selectable ? pickSelectable(d, choices) : autoResolve(d, running);
		if (!option) continue;
		if (d.decisionType === 'scenario_version') {
			version = option.id;
			gatesResolutions = d.gatesResolutions === true;
		}
		if (d.decisionType === 'resolution' && d.selectable) {
			if (option.requires && !evalCondition(option.requires, running)) gates.push({ decisionId: d.decisionId, option, reason: 'requires', requires: option.requires });
			if (!reachableInVersion(option, gatesResolutions, version)) gates.push({ decisionId: d.decisionId, option, reason: 'version', version });
		}
		const co: ChosenOption = { decisionId: d.decisionId, decisionType: d.decisionType, option, selectable: d.selectable };
		// Against `running`, the state the branch was picked with.
		if (!d.selectable && d.decisionType === 'conditional_outcome') {
			const others = d.options.filter((o) => o.id !== option.id);
			if (others.length) co.alternatives = others.map((o) => ({ option: o, conditionHolds: evalCondition(o.conditionLogic, running) }));
		}
		chosen.push(co);
		running = thread(running, option);
	}
	return { chosen, gates };
}

export interface ResolutionOffer {
	option: LogicOption;
	/** Its `requires` holds and the version played can reach it. */
	offerable: boolean;
}

/** The resolutions at `location`, marked by whether the plan can reach them. */
export function resolutionOffers(fileCode: FileCode, choices: Record<DecisionId, OptionId>, state: CampaignState, entryTime: number, location?: NodeId): ResolutionOffer[] {
	const file = getFile(fileCode);
	if (!file) return [];
	let running: CampaignState = { ...state, timePassed: entryTime };
	let version: OptionId | undefined;
	let gatesResolutions = false;
	let resolution: LogicDecision | undefined;
	for (const d of applicableDecisions(file)) {
		if (!decisionAppliesAt(file, d.decisionId, location)) continue;
		if (d.appliesIf && !evalCondition(d.appliesIf, running)) continue; // decision gated off by an earlier choice
		if (d.decisionType === 'resolution') {
			resolution = d;
			continue; // evaluate against the state built from the upstream decisions
		}
		const option = d.selectable ? pickSelectable(d, choices) : autoResolve(d, running);
		if (!option) continue;
		if (d.decisionType === 'scenario_version') {
			version = option.id;
			gatesResolutions = d.gatesResolutions === true;
		}
		running = thread(running, option);
	}
	if (!resolution) return [];
	return resolution.options
		.filter((o) => o.selectable)
		.map((o) => ({ option: o, offerable: evalCondition(o.requires ?? null, running) && reachableInVersion(o, gatesResolutions, version) }));
}
