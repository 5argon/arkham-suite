/** Simulates a player-made plan for The Scarlet Keys. */

export * from './types.js';

export {
	loadLogic,
	loadEn,
	validateIntegrity,
	DatabaseIntegrityError,
	metadata,
	getFile,
	getEnFile,
	getLocation,
	locationIds,
	getMarker,
	sideStoryForLocation,
	achievements,
	campaignLog,
	optionText,
	optionById,
	decisionText,
	fileTitle,
	keyName,
	characterName,
	locationName,
	logText,
	markerLabel,
	effectText,
	sideStoryProductName,
	achievementName,
	achievementDescription,
} from './data/load.js';

export { resolveLocalized } from './i18n/recipe.js';
export { catalog, chaosAdjustments, resolutionGating, type SolverCatalog, type CatalogEntry, type ChaosAdjustmentSource } from './catalog.js';

export { initialState, applyFile, travelTo, computeTrust, computeDeception, keysHeldByInvestigator, bearerIsInvestigator } from './graph/state.js';
export { distance, shortestPath, isNodeUnlocked, isPassable, reachableFrom, lockableNodes } from './graph/graph.js';
export { applyEffect, sumTime, type Draft } from './graph/effects.js';
export { evalCondition, type FinaleContext } from './graph/conditions.js';
export {
	playableFilesAt,
	applicableDecisions,
	selectableDecisions,
	visibleSelectableDecisions,
	decisionAppliesAt,
	optionsForDecision,
	defaultOptionId,
	isAutoFile,
	resolveFile,
	resolutionOffers,
	type PlayableFile,
	type ChosenOption,
	type BranchAlternative,
	type GateViolation,
	type FileResolution,
	type ResolutionOffer,
} from './graph/model.js';

export {
	simulatePlan,
	reachableDestinations,
	chaosTokenTrail,
	type Plan,
	type PlanStep,
	type SimStep,
	type PlanTrajectory,
	type StepProblem,
	type StepProblemKind,
	type Destination,
	type ChaosTokenEvent,
} from './solver/simulate.js';
export { mapRoute, type MapRoute, type RouteLeg, type RouteStop } from './solver/route.js';
export {
	predictFinale,
	finaleInsights,
	coterieVoteGuide,
	coterieAttemptAssertion,
	COTERIE_ATTEMPT_PREFIX,
	type FinalePrediction,
	type MemberVote,
	type MemberVoteDetail,
	type FinaleInsights,
	type CoteriePathCheck,
	type EpilogueCheck,
	type CoterieAttempt,
	type VoteTransition,
	type CoterieMemberVotes,
} from './solver/trial.js';
export { evaluateAchievements } from './solver/achievements.js';
