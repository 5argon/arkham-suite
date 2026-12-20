/**
 * Runs a player-made plan through the campaign state, step by step. A step that breaks a rule is
 * marked with its problems and still applied, so the rest of the plan keeps its numbers.
 */

import { getFile, getLocation, loadLogic, locationIds, locationName, metadata, optionById, optionText, sideStoryForLocation } from '../data/load.js';
import { distance, isNodeUnlocked } from '../graph/graph.js';
import { type ChosenOption, type GateViolation, playableFilesAt, type PlayableFile, resolveFile } from '../graph/model.js';
import { CHAOS_CAP } from '../graph/effects.js';
import { applyFile, bearerIsInvestigator, computeDeception, computeTrust, initialState, keysHeldByInvestigator, travelTo } from '../graph/state.js';
import type { CampaignState, DecisionId, Effect, FileCode, KeyId, LocalizedString, LogicOption, MarkerSymbol, NodeId, OptionId } from '../types.js';
import { finaleInsights, predictFinale, type FinaleInsights, type FinalePrediction } from './trial.js';

// --- public types -----------------------------------------------------------

export interface PlanStep {
	location: NodeId;
	/** A file code, a side story's product id, or `''` for travel only. */
	fileCode: FileCode;
	/** By decision. What the game decides isn't here. */
	choices?: Record<DecisionId, OptionId>;
	useTicket?: boolean;
	/** Stops without playing, to pass time. */
	travelOnly?: boolean;
}

export interface Plan {
	steps: PlanStep[];
	/** Board outcomes the player states (`desiReal`). */
	assertions?: string[];
}

export type StepProblemKind = 'node_locked' | 'requires_unmet' | 'unreachable' | 'ticket_unavailable' | 'stop_locked' | 'no_file';

export interface StepProblem {
	kind: StepProblemKind;
	detail: LocalizedString;
}

export interface SimStep {
	location: NodeId;
	fileCode: FileCode;
	kind: PlayableFile['kind'] | 'travel';
	/** In file order, the game's own branches included. */
	chosen: ChosenOption[];
	travelCost: number;
	usedTicket?: { from: NodeId; to: NodeId; saved: number };
	/** The clock on arrival. */
	entryTime: number;
	timeAfter: number;
	stateAfter: CampaignState;
	/** Change in the tally. */
	trustDelta: number;
	deceptionDelta: number;
	firedReports: MarkerSymbol[];
	travelOnly: boolean;
	/** Empty when the step is legal. */
	problems: StepProblem[];
	warnings: LocalizedString[];
	/** For a finale step, predicted from the state before it. */
	finale?: FinalePrediction;
	campaignResult?: 'win' | 'lose';
}

export interface PlanTrajectory {
	steps: SimStep[];
	finalState: CampaignState;
	/** Prologue and finale included. */
	scenarioCount: number;
	keysHeld: KeyId[];
	/** Passes the ζ box holding a Key, so one is stolen at random. */
	keyTheftRisk: boolean;
	/** Plays a Ruses and Reclamation after the theft. */
	keyRecoveryAvailable: boolean;
	/** Predicted from the final state, even without a finale step. */
	finale: FinalePrediction;
	/** The reasoning behind it. */
	finaleDetail: FinaleInsights;
}

const ZETA_BOX = 20;

// --- helpers ----------------------------------------------------------------

const loc = (id: string, params: Record<string, string | number> = {}): LocalizedString => ({ id, params });

/** The file that opens each location. */
let _unlockers: Map<NodeId, string> | null = null;
function unlockHint(node: NodeId): string {
	if (!_unlockers) {
		_unlockers = new Map();
		for (const f of loadLogic().files) for (const d of f.decisions) for (const o of d.options) for (const e of o.effects) if (e.type === 'unlock') for (const lid of e.locationIds) if (!_unlockers.has(lid)) _unlockers.set(lid, e.fileCode ?? f.fileCode);
	}
	return _unlockers.get(node) ?? '';
}

/** A side story's time, and its Key if it gives one. */
function sideStoryChosen(location: NodeId, productId: string): ChosenOption | undefined {
	const side = sideStoryForLocation(location);
	const product = side?.products.find((p) => p.id === productId);
	if (!side || !product) return undefined;
	const effects: Effect[] = [{ type: 'time', delta: product.timeCost }];
	if (side.grantsKeyId) effects.push({ type: 'key', keyId: side.grantsKeyId, bearer: side.bearer ?? 'investigator' });
	const option: LogicOption = { id: product.id, selectable: true, effects, conditionLogic: null };
	return { decisionId: `side:${product.id}`, decisionType: 'resolution', option, selectable: true };
}

function gateProblem(fileCode: FileCode, g: GateViolation): StepProblem {
	if (g.reason === 'version') {
		const version = g.version ? (optionById(fileCode, g.version)?.dropdownText ?? g.version) : '';
		return { kind: 'requires_unmet', detail: loc('problem_version_locked', { resolution: optionText(fileCode, g.decisionId, g.option.id)?.dropdownText ?? g.option.id, version }) };
	}
	const en = optionText(fileCode, g.decisionId, g.option.id);
	// Its wording, else the resolution's name. Never the raw id.
	return { kind: 'requires_unmet', detail: loc('problem_requires_unmet', { requires: en?.condition ?? en?.dropdownText ?? g.option.id }) };
}

function campaignResultOf(chosen: ChosenOption[]): 'win' | 'lose' | undefined {
	for (const c of chosen) for (const e of c.option.effects) if (e.type === 'campaign') return e.result;
	return undefined;
}

/** Played something, not just travelled. */
function isScenarioStep(s: SimStep): boolean {
	return !s.travelOnly && (s.kind === 'scenario' || s.kind === 'prologue' || s.kind === 'finale');
}

/** -1 when never. */
function lastStopIndex(steps: SimStep[], node: NodeId): number {
	for (let i = steps.length - 1; i >= 0; i--) {
		const s = steps[i]!;
		if (s.location === node && !s.travelOnly && s.kind !== 'travel') return i;
	}
	return -1;
}

/** The most permissive one the options give. */
function revisitGrant(chosen: ChosenOption[]): { afterScenario: boolean } | undefined {
	let grant: { afterScenario: boolean } | undefined;
	for (const c of chosen) for (const e of c.option.effects) if (e.type === 'allowRevisit') grant = { afterScenario: (grant?.afterScenario ?? true) && e.afterScenario };
	return grant;
}

// --- the simulation ---------------------------------------------------------

export function simulatePlan(plan: Plan): PlanTrajectory {
	const meta = metadata();
	const omegaBox = meta.timeTrackBoxes; // ω (the final box) forces / warps to the finale.
	let state: CampaignState = { ...initialState(), boardStates: new Set(plan.assertions ?? []) };
	const steps: SimStep[] = [];
	let theftRisk = false;
	let recoveryAvailable = false;

	for (const ps of plan.steps) {
		const before = state;
		const location = ps.location;
		const travelOnly = ps.travelOnly === true || ps.fileCode === '';
		const pf: PlayableFile | undefined = travelOnly ? undefined : playableFilesAt(location).find((p) => p.fileCode === ps.fileCode);
		const problems: StepProblem[] = [];
		const warnings: LocalizedString[] = [];

		if (!isNodeUnlocked(location, before.unlocked)) {
			problems.push({ kind: 'node_locked', detail: loc('problem_node_locked', { node: locationName(location), code: unlockHint(location) }) });
		}

		// A ticket or the ω warp takes 0.
		const reachDist = distance(before.unlocked, before.location, location);
		const omegaWarp = location === meta.finaleLocation && before.timePassed >= omegaBox;
		let travelCost: number;
		let usedTicket: SimStep['usedTicket'];
		if (omegaWarp) {
			travelCost = 0;
			warnings.push(loc('warning_omega_warp', {}));
		} else if (ps.useTicket) {
			travelCost = 0;
			usedTicket = { from: before.location, to: location, saved: Number.isFinite(reachDist) ? reachDist : 0 };
			if (!before.hasTicket) problems.push({ kind: 'ticket_unavailable', detail: loc('problem_ticket_unavailable', {}) });
		} else if (Number.isFinite(reachDist)) {
			travelCost = reachDist;
		} else {
			travelCost = 0; // provisional — keep downstream time finite
			problems.push({ kind: 'unreachable', detail: loc('problem_unreachable', { node: locationName(location) }) });
		}

		const entryTime = before.timePassed + travelCost;

		let chosen: ChosenOption[] = [];
		let after: CampaignState;
		let firedReports: MarkerSymbol[];
		let finale: FinalePrediction | undefined;
		let campaignResult: 'win' | 'lose' | undefined;
		const kind: SimStep['kind'] = travelOnly ? 'travel' : (pf?.kind ?? 'travel');

		if (travelOnly) {
			({ state: after, firedReports } = travelTo(before, location, travelCost, ps.useTicket === true));
		} else if (!pf) {
			// Gone from the data since the link was shared.
			problems.push({ kind: 'no_file', detail: loc('problem_no_file', { file: ps.fileCode, node: locationName(location) }) });
			({ state: after, firedReports } = travelTo(before, location, travelCost, ps.useTicket === true));
		} else {
			// One stop per location, but for London and the few that let the cell come back (Rome and
			// Bermuda after another scenario, the Ybor City safehouse any time).
			if (before.visitedStops.has(location) && location !== meta.startLocation) {
				const priorIdx = lastStopIndex(steps, location);
				const grant = priorIdx >= 0 ? revisitGrant(steps[priorIdx]!.chosen) : undefined;
				const scenarioSince = priorIdx >= 0 && steps.slice(priorIdx + 1).some(isScenarioStep);
				const revisitAllowed = grant !== undefined && (!grant.afterScenario || scenarioSince);
				if (!revisitAllowed) {
					const detail = grant?.afterScenario ? loc('problem_stop_needs_scenario', { node: locationName(location) }) : loc('problem_stop_locked', { node: locationName(location) });
					problems.push({ kind: 'stop_locked', detail });
				}
			}

			if (pf.isSideStory) {
				const sc = sideStoryChosen(location, ps.fileCode);
				chosen = sc ? [sc] : [];
			} else {
				const file = getFile(ps.fileCode)!;
				const resolution = resolveFile(file, ps.choices ?? {}, before, entryTime, location);
				chosen = resolution.chosen;
				for (const g of resolution.gates) problems.push(gateProblem(ps.fileCode, g));
				if (pf.kind === 'finale') {
					finale = predictFinale(before);
					if (finale.judgmentLog) {
						chosen = [
							{ decisionId: 'COTK.judgment', decisionType: 'vote_outcome', selectable: false, option: { id: finale.judgment, selectable: false, effects: [{ type: 'record', entryId: finale.judgmentLog }], conditionLogic: null } },
							...chosen,
						];
					}
				}
				campaignResult = campaignResultOf(chosen);
			}
			({ state: after, firedReports } = applyFile(before, location, ps.fileCode, chosen, travelCost, ps.useTicket === true));
		}

		if (before.timePassed < ZETA_BOX && after.timePassed >= ZETA_BOX) {
			if ([...before.keys.values()].some(bearerIsInvestigator)) theftRisk = true;
		}
		if (theftRisk && ps.fileCode === '14-C') recoveryAvailable = true;

		steps.push({
			location,
			fileCode: ps.fileCode,
			kind,
			chosen,
			travelCost,
			usedTicket,
			entryTime,
			timeAfter: after.timePassed,
			stateAfter: after,
			trustDelta: computeTrust(after.recorded) - computeTrust(before.recorded),
			deceptionDelta: computeDeception(after.recorded) - computeDeception(before.recorded),
			firedReports,
			travelOnly,
			problems,
			warnings,
			finale,
			campaignResult,
		});
		state = after;
	}

	const scenarioCount = steps.filter((s) => !s.travelOnly && (s.kind === 'scenario' || s.kind === 'prologue' || s.kind === 'finale')).length;
	return {
		steps,
		finalState: state,
		scenarioCount,
		keysHeld: keysHeldByInvestigator(state),
		keyTheftRisk: theftRisk,
		keyRecoveryAvailable: recoveryAvailable,
		finale: predictFinale(state),
		finaleDetail: finaleInsights(state),
	};
}

// --- chaos-bag token trail --------------------------------------------------

/**
 * One Tablet or Elder Thing change, in play order. Not the epilogue's Trust and Deception tallies,
 * which are counted from the log. `overflowXp` is given when the bag already has 4, and the token
 * then stays out.
 */
export interface ChaosTokenEvent {
	stepIndex: number;
	fileCode: FileCode;
	decisionId: DecisionId;
	optionId: OptionId;
	kind: 'trust' | 'deception';
	tabletDelta: number;
	elderThingDelta: number;
	overflowXp: number;
	/** After it. */
	tablet: number;
	elderThing: number;
}

export function chaosTokenTrail(trajectory: PlanTrajectory): ChaosTokenEvent[] {
	let tablet = initialState().tablet;
	let elderThing = initialState().elderThing;
	const out: ChaosTokenEvent[] = [];
	const apply = (dT: number, dE: number) => {
		let xp = 0;
		let t = tablet + dT;
		if (dT > 0 && t > CHAOS_CAP) { xp += t - CHAOS_CAP; t = CHAOS_CAP; }
		t = Math.max(0, t);
		let e = elderThing + dE;
		if (dE > 0 && e > CHAOS_CAP) { xp += e - CHAOS_CAP; e = CHAOS_CAP; }
		e = Math.max(0, e);
		const tabletDelta = t - tablet;
		const elderThingDelta = e - elderThing;
		tablet = t;
		elderThing = e;
		return { overflowXp: xp, tabletDelta, elderThingDelta };
	};
	trajectory.steps.forEach((step, stepIndex) => {
		for (const c of step.chosen) {
			for (const eff of c.option.effects) {
				if (eff.type === 'trust' || eff.type === 'deception') {
					const r = apply(eff.type === 'trust' ? 1 : -1, eff.type === 'trust' ? -1 : 1);
					out.push({ stepIndex, fileCode: step.fileCode, decisionId: c.decisionId, optionId: c.option.id, kind: eff.type, ...r, tablet, elderThing });
				}
			}
		}
	});
	return out;
}

// --- picker helpers (annotate, never hide — invalid steps are allowed) ------

export interface Destination {
	node: NodeId;
	name: string;
	/** `null` when out of reach. */
	travel: number | null;
	locked: boolean;
	markerType: ReturnType<typeof getLocation>['markerType'];
	/** Side stories included. */
	files: PlayableFile[];
}

/** From `state`, with travel and locks. */
export function reachableDestinations(state: CampaignState): Destination[] {
	const out: Destination[] = [];
	for (const id of locationIds()) {
		const files = playableFilesAt(id);
		if (files.length === 0) continue;
		const d = distance(state.unlocked, state.location, id);
		out.push({
			node: id,
			name: locationName(id),
			travel: Number.isFinite(d) ? d : null,
			locked: !isNodeUnlocked(id, state.unlocked),
			markerType: getLocation(id).markerType,
			files,
		});
	}
	out.sort((a, b) => (a.travel ?? Infinity) - (b.travel ?? Infinity) || (a.name < b.name ? -1 : 1));
	return out;
}

/** For tests. */
export function _resetSimulateCaches(): void {
	_unlockers = null;
}
