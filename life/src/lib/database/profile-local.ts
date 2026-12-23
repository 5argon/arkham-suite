/**
 * Builds a profile subject's payload from the local database: the account (no filter), one roster
 * member, or a play group. Built in three cacheable segments (see profile-cache.ts) that
 * `assemblePayload` recombines.
 */
import { buildMajorLeagueArkham } from '$lib/campaign/mla/major-league-arkham';
import { resolveTasks, withResolvedTasks } from '$lib/campaign/campaigns/tdc-task';
import * as m from '$lib/paraglide/messages.js';
import {
	achievementInferScope,
	achievementsFor,
	getCampaignLog,
	type CampaignLog
} from '@5argon/arkham-campaign-data';
import type { CardCode, Product } from '@5argon/arkham-kohaku';
import {
	toRecordedState,
	scenarioXpFromLogs,
	scenarioChoicesFromLogs,
	scenarioResolutionsFromLogs,
	scenarioSkippedFromLogs,
	nameChoicesFromLogs,
	standalonesFromLogs,
	scenarioSequence,
	scenarioTiersFromLogs,
	scarletKeyBearersFromLogs,
	erasedFromExistenceFromLogs,
	possessedInvestigatorsFromLogs,
	type LocalLog,
	manualTickKey
} from '$lib/campaign/records/recorded-state';
import {
	aggregateOfficialTiered,
	needsUntrackedTier,
	trackedItems,
	type AchievementTierStats,
	type ProfileFamily
} from '$lib/campaign/achievements/achievement-aggregate';
import type { CampaignRecord } from '$lib/campaign/records/campaign-record';
import {
	buildFullClearGrid,
	buildWinLossRecord,
	buildEndings,
	playWon
} from '$lib/campaign/outcomes/clear-status';
import { campaignTracked, filterTrackedRecords, tierTracked } from '$lib/campaign/records/tracking';
import { trackedProductList } from '$lib/campaign/utils/ownership';
import { buildScenarioStats } from '$lib/campaign/stats/scenario-stats';
import { buildStandaloneUsage } from '$lib/campaign/outcomes/standalone-usage';
import { isChallengeScenario } from '$lib/campaign/standalones/standalone-product';
import {
	buildStandaloneArchives,
	playersOf,
	type InsertedStandalonePlay
} from '$lib/campaign/outcomes/standalone-archives';
import type { StandaloneEntry } from '$lib/campaign/records/recorded-state';
import { standaloneResolvedEntries } from '$lib/campaign/outcomes/standalone-logs';
import { buildBespoke } from '$lib/campaign/campaigns/registry';
import { activeUltimatums, type OrthodoxyRule } from '$lib/campaign/records/ultimatums-boons';
import {
	deckEnd,
	deckExperience,
	epicLogLines,
	epicRuns,
	recordUltimatumsBoons
} from '$lib/campaign/epic/epic';
import {
	buildRefractionUsage,
	buildUltimatumBoonUsage
} from '$lib/campaign/records/ultimatum-boon-usage';
import { investigatorCampaignsOf } from '$lib/campaign/records/investigator-campaigns';
import {
	campaignInvestigatorOf,
	canonInvestigator,
	cardClasses,
	deckFrontCode,
	playInvestigators
} from '$lib/campaign/decks/card-identity';
import { deckCareerAccumulator, type DeckInput } from '$lib/campaign/decks/deck-career';
import {
	buildDeckHistory,
	namedInsightDecks,
	standaloneModeCareers
} from '$lib/campaign/decks/deck-history';
import { stripPayload } from '$lib/profile/strip-payload';
import { parseDeckVersions } from '$lib/campaign/decks/deck-versions';
import {
	chainFootprint,
	customizableAccumulator,
	customizableUsage,
	multiClassAccessAccumulator,
	eligibilityAccumulator,
	spotlightAccumulator
} from '$lib/campaign/decks/insight-scan';
import { effectiveTrauma, investigatorsLeft } from '$lib/campaign/decks/deck-trauma-card';
import { buildPlayOutcomes } from '$lib/campaign/outcomes/play-outcomes';
import { buildRewards } from '$lib/campaign/rewards/rewards';
import { standaloneKey } from '$lib/campaign/standalones/define';
import { playableAsSideStory } from '$lib/campaign/standalones/standalone-difficulties';
import { buildStandaloneBespoke } from '$lib/campaign/standalones/registry';
import { isCoreOnlyCampaign } from '$lib/campaign/utils/deck-purity';
import { achievementFamilyOf, baseFamilyOf, familyOf } from '$lib/campaign/records/campaign-family';
import { GROUPED_CAMPAIGNS, campaignGroupOf } from '$lib/campaign/utils/campaign-group';
import { difficultyOf } from '$lib/campaign/records/play';
import { applyTskTierResolutionInference } from '$lib/campaign/campaigns/tsk/rules';
import {
	buildSpecialInteractions,
	resolveSpecialInteractions,
	type CardLookup
} from '$lib/campaign/outcomes/special-interactions';
import { cardXpByCode, getAllCards } from '$lib/card-data';
import { cleanGlyphText } from '$lib/campaign/utils/entry-text';
import {
	layoutsShown,
	resolveProfileSettings,
	shows,
	type CampaignGroup,
	type Difficulty,
	type ProfileSettings
} from '$lib/campaign/profile/profile-settings';
import {
	coreCantripCards,
	insightTrackedCodeSet,
	specialistCodeSet
} from '$lib/campaign/utils/card-filters';
import type {
	CalendarEntry,
	ProfileAchievementsData,
	InsightDeck,
	ProfileCampaign,
	ProfilePayload,
	MetaSegment,
	LogsSegment,
	ProfileSubject,
	ProfileSummary,
	UsedOnceContext,
	UsedOnceMap
} from '$lib/profile/profile-types';
import {
	allRecords,
	findPlayer,
	findPlayGroup,
	numberedHands,
	resolvePlayerCount,
	type CampaignRecord as DocCampaign,
	type DatabaseDocument,
	type DeckRecord
} from './document';
import { ACCOUNT_SUBJECT, type CardsScan } from './profile-cache';
import { recordClearState } from './record-clear-state';
import { logOnlyRecord, logResolutionsOf, namedByLog } from '$lib/campaign/records/log-resolutions';
import { playStoryCards } from '$lib/campaign/records/story-cards';
import { familyName } from './record-names';
import { fillSheet } from '$lib/campaign/log-sheet/fill';
import { hasLogSheet } from '$lib/campaign/log-sheet/sheets';
import type { SlotValue } from '$lib/campaign/log-sheet/types';
import { loadCampaignLog } from '$lib/campaign/records/campaign-log-source';
import { parseSubjectKey, playModeCounts, type PlayMode } from '$lib/profile/play-mode';

// ─── Subject resolution + filtering ──────────────────────────────────────────

/** The player codes a subject key covers: `null` for the whole account, empty for an unknown key. */
export function subjectCodes(doc: DatabaseDocument, key: string): Set<string> | null {
	if (key === ACCOUNT_SUBJECT) return null;
	if (doc.players.some((p) => p.playerCode === key)) return new Set([key]);
	const group = findPlayGroup(doc, key);
	if (group) return new Set(group.memberCodes);
	return new Set();
}

/** Whose plays count, and which of them by how many played. */
interface Who {
	playerCodes: Set<string> | null;
	playMode: PlayMode;
}

/** Who a payload is about plus the settings that decide which plays count. */
interface ProfileScope extends Who {
	/** `null` tracks every product. */
	trackedProducts: Product[] | null;
	trackedDifficulties: Difficulty[];
	/** The Standalones section shows; off, the plays only unlock their reward cards. */
	showStandalones: boolean;
	/** Standalone Mode plays are also counted apart from the side stories. */
	separateStandaloneMode: boolean;
	/** Challenge scenarios count among them. */
	trackChallenges: boolean;
	/** Major League Arkham rounds get their season pages (with the Standalones section). */
	showMajorLeagueArkham: boolean;
	/** Return-to plays also count toward their original campaign. */
	mergeReturnTo: boolean;
	/** Return-to boxes have no rows or pages of their own. */
	hideReturnTo: boolean;
	/** Compile the achievements at all. */
	showAchievements: boolean;
	/** Leave out the unearned achievements that need an untracked difficulty. */
	hideUntrackedAchievements: boolean;
	/** Count the "Line in the Sand" achievements. */
	trackLineInTheSand: boolean;
	/** Count the "… Expertise" achievements. */
	trackExpertise: boolean;
	/** When a campaign counts the Ultimatum of Orthodoxy without picking it. */
	orthodoxy: OrthodoxyRule;
	/** Compile the Epic Campaign Mode runs. */
	epicCampaignMode: boolean;
	/** Which Ultimatums, Boons and Refractions to showcase, and the resolutions and endings under a
	 *  Refraction. */
	ultimatumsBoons: {
		ultimatums: boolean;
		boons: boolean;
		refractions: boolean;
		/** Each by the Refraction's kind. */
		refractionResolutions: { ultimatum: boolean; boon: boolean };
		refractionOutcomes: { ultimatum: boolean; boon: boolean };
	};
	/** Compile each Calendar campaign's log sheet. */
	showLogSheets: boolean;
	/** Killed and insane investigators as photos on the log sheet. */
	killedAndInsanePhotos: boolean;
}

function profileScope(doc: DatabaseDocument, key: string): ProfileScope {
	const settings = resolveProfileSettings(doc.profileSettings);
	const combine = settings.combineReturnTo === true;
	const { code, view } = parseSubjectKey(key);
	return {
		playerCodes: subjectCodes(doc, code),
		playMode:
			view ?? (settings.separateSolo && settings.excludeSoloFromMain ? 'multiplayer' : 'all'),
		trackedProducts: trackedProductList(settings.untrackedProducts),
		trackedDifficulties: settings.trackedDifficulties,
		showStandalones: settings.showStandalones,
		separateStandaloneMode: settings.showStandalones && settings.separateStandaloneMode,
		trackChallenges: settings.trackChallenges,
		showMajorLeagueArkham: settings.showStandalones && settings.showMajorLeagueArkham,
		mergeReturnTo: combine,
		hideReturnTo: combine,
		showAchievements: settings.showAchievements,
		hideUntrackedAchievements: settings.hideUntrackedDifficultyAchievements,
		trackLineInTheSand: settings.trackLineInTheSand,
		trackExpertise: settings.trackExpertise,
		orthodoxy: {
			withoutTabooCards: settings.orthodoxyWithoutTabooCards,
			mode: settings.orthodoxyMode
		},
		epicCampaignMode: settings.epicCampaignMode,
		ultimatumsBoons: {
			ultimatums: settings.showUltimatums,
			boons: settings.showBoons,
			refractions: settings.showRefractions,
			refractionResolutions: {
				ultimatum: settings.showUltimatumRefractionResolutions,
				boon: settings.showBoonRefractionResolutions
			},
			refractionOutcomes: {
				ultimatum: settings.showUltimatumRefractionOutcomes,
				boon: settings.showBoonRefractionOutcomes
			}
		},
		showLogSheets: settings.showLogSheets,
		killedAndInsanePhotos: settings.killedAndInsanePhotos
	};
}

/** A profile of solo plays alone. */
const soloMode = (who: Who): boolean => who.playMode === 'solo' || who.playMode === 'trueSolo';

/** A play that counts for `who`: one they took part in, of the player count their profile counts. */
function campaignInSubject(c: DocCampaign, who: Who): boolean {
	const { playerCodes } = who;
	return (
		(playerCodes === null || c.participants.some((p) => playerCodes.has(p.playerCode))) &&
		playModeCounts(
			who.playMode,
			resolvePlayerCount(c.playerCount, c.participants.length),
			c.multiHanded
		)
	);
}

function deckInSubject(ownerCode: string | null, playerCodes: Set<string> | null): boolean {
	return playerCodes === null || (ownerCode !== null && playerCodes.has(ownerCode));
}

// ─── Record hydration ────────────────────────────────────────────────────────

function toLocalLogs(c: DocCampaign): LocalLog[] {
	return c.logs.map((e, i) => ({
		clientId: `${c.id}:${i}`,
		key: e.key,
		section: e.section,
		args: e.args.map((a) => ({ type: a.type, value: a.value }))
	}));
}

/** Distinct investigator codes the subject ran in a campaign (its in-subject decks). */
function subjectInvestigators(c: DocCampaign, playerCodes: Set<string> | null): CardCode[] {
	const codes = new Set<CardCode>();
	for (const deck of c.decks) {
		if (deckInSubject(deck.ownerCode, playerCodes))
			codes.add(deckFrontCode(deck.investigator) as CardCode);
	}
	return [...codes];
}

/** The counts a campaign kept for its tallied achievements. */
function talliesOf(c: DocCampaign): Record<string, number> {
	return Object.fromEntries(
		Object.entries(c.achievementTrackers ?? {}).filter(
			(t): t is [string, number] => typeof t[1] === 'number'
		)
	);
}

function recordFor(
	doc: DatabaseDocument,
	c: DocCampaign,
	log: NonNullable<ReturnType<typeof getCampaignLog>>,
	playerCodes: Set<string> | null,
	orthodoxy: OrthodoxyRule
): CampaignRecord {
	const localLogs = toLocalLogs(c);
	const recorded = toRecordedState(log, localLogs, {
		difficulty: c.difficulty,
		decks: c.decks,
		storyCards: playStoryCards(c.campaignCode, c.decks, localLogs),
		partySize:
			numberedHands(c.multiHanded, c.decks) ??
			resolvePlayerCount(c.playerCount, c.participants.length),
		investigatorCampaigns: investigatorCampaignsOf(
			log,
			c.decks.map((d) => d.investigator.investigatorCode)
		),
		investigators: investigatorsLeft(c.decks),
		ultimatums: activeUltimatums(
			{ ultimatums: recordUltimatumsBoons(doc, c).ultimatums, decks: c.decks },
			orthodoxy
		)
	});
	const logResolutions = logResolutionsOf(log, recorded.recordedLogs);
	// The Extra tab's resolution, else the log's; then cross-fill TSK tier ⇄ resolution implications
	// (Dead Heat's 25+ time tier ⇔ R5).
	const { resolutions: scenarioResolutions, tiers: scenarioTiers } =
		applyTskTierResolutionInference(
			{ ...namedByLog(logResolutions), ...scenarioResolutionsFromLogs(localLogs) },
			scenarioTiersFromLogs(localLogs)
		);
	const scenarioChoices = withResolvedTasks(
		scenarioChoicesFromLogs(localLogs),
		resolveTasks(log, c.decks, localLogs)
	);
	const won = playWon(log, recorded, { scenarioChoices, scenarioResolutions });
	if (won !== undefined) recorded.won = won;
	return {
		campaignCode: c.campaignCode,
		campaignId: c.id,
		recorded,
		manual: new Set(c.manualAchievements.map((a) => manualTickKey(a.achievementId, a.itemId))),
		tallies: talliesOf(c),
		scenarioXp: scenarioXpFromLogs(localLogs),
		boons: recordUltimatumsBoons(doc, c).boons ?? [],
		// TDC's tasks as worked out from the decks too (never stored).
		scenarioChoices,
		scenarioResolutions,
		logResolutions,
		scenarioSkipped: scenarioSkippedFromLogs(localLogs),
		nameChoices: nameChoicesFromLogs(log, localLogs),
		standalones: standalonesFromLogs(localLogs),
		route: scenarioSequence(log, localLogs),
		scenarioTiers,
		// A bearer the log names by another printing than the deck counts as that deck's investigator.
		scarletKeyBearers: Object.fromEntries(
			Object.entries(scarletKeyBearersFromLogs(log, localLogs)).map(([key, bearers]) => [
				key,
				bearers.map(
					(b) =>
						campaignInvestigatorOf(
							b,
							c.decks.map((d) => d.investigator.investigatorCode)
						) ?? b
				)
			])
		),
		erasedCards: erasedFromExistenceFromLogs(localLogs),
		possessedInvestigators: possessedInvestigatorsFromLogs(localLogs),
		subjectInvestigators: subjectInvestigators(c, playerCodes),
		cardTrails: cardTrails(c, log, playerCodes),
		investigators: playInvestigators(c.decks),
		coreOnly: isCoreOnlyCampaign(c.decks.filter((d) => deckInSubject(d.ownerCode, playerCodes))),
		finishDate: c.finishDate ?? null,
		playerCount: resolvePlayerCount(c.playerCount, c.participants.length),
		multiHanded: c.multiHanded,
		hands: numberedHands(c.multiHanded, c.decks),
		linked: new Set((c.linkedLog ?? []).map((e) => e.key))
	};
}

/** The cards a family reads across deck versions, by base family: The Forgotten Age's Poisoned. */
const TRAIL_CARDS: Record<string, readonly string[]> = { tfa: ['04102'] };

/** Each subject deck's copies of its family's trail cards in every version, oldest first. */
function cardTrails(
	c: DocCampaign,
	log: NonNullable<ReturnType<typeof getCampaignLog>>,
	playerCodes: Set<string> | null
): CampaignRecord['cardTrails'] {
	const codes = TRAIL_CARDS[baseFamilyOf(log)];
	if (!codes) return undefined;
	return c.decks
		.filter((d) => d.versions.length && deckInSubject(d.ownerCode, playerCodes))
		.flatMap((d) => {
			const slots = d.versions.map((v) => {
				try {
					return (JSON.parse(v.ahdbJson) as { slots?: Record<string, number> }).slots ?? {};
				} catch {
					return {};
				}
			});
			return codes.map((code) => ({
				deckId: d.id,
				investigator: deckFrontCode(d.investigator),
				code,
				counts: slots.map((s) => s[code] ?? 0)
			}));
		});
}

/** The subject's finished campaigns with a known campaign-data log; a draft feeds no statistic. */
function subjectRecords(doc: DatabaseDocument, who: ProfileScope): CampaignRecord[] {
	const records: CampaignRecord[] = [];
	for (const c of doc.campaigns) {
		if (c.draft || !campaignInSubject(c, who)) continue;
		const log = getCampaignLog(c.campaignCode);
		if (!log) continue;
		records.push(recordFor(doc, c, log, who.playerCodes, who.orthodoxy));
	}
	return records;
}

/** A side story played inside a campaign, as a play of the `side` catalogue: its resolution, its own
 *  Extra choices and the Campaign Notes it added to the host's log, at the host campaign's difficulty
 *  and finish date. Two plays of one side story in a campaign share those notes. */
function sideStoryRecord(s: StandaloneEntry, host: CampaignRecord): CampaignRecord {
	const own = new Set(standaloneResolvedEntries('side', s.standalone).map((e) => e.key));
	return {
		campaignCode: 'side',
		campaignId: host.campaignId,
		recorded: {
			difficulty: host.recorded.difficulty,
			recordedLogs: new Set([...(host.recorded.recordedLogs ?? [])].filter((k) => own.has(k))),
			crossedLogs: new Set(),
			recordedSectionItems: {}
		},
		manual: new Set(),
		scenarioResolutions: s.resolution ? { [s.standalone]: s.resolution } : {},
		scenarioChoices: Object.fromEntries(
			Object.entries(s.choices ?? {}).map(([id, value]) => [`${s.standalone}.${id}`, value])
		),
		finishDate: host.finishDate ?? null
	};
}

/** The side stories played inside the subject's campaigns, each with its play record. A scenario
 *  that can't be a side-story (The Labyrinths of Lunacy) is left out, saved there or not. */
function insertedSideStories(
	doc: DatabaseDocument,
	records: CampaignRecord[]
): { play: InsertedStandalonePlay; rec: CampaignRecord }[] {
	const decksById = new Map(doc.campaigns.map((c) => [c.id, c.decks]));
	return records.flatMap((host) => {
		const log = getCampaignLog(host.campaignCode);
		if (!log) return [];
		const investigators = (host.campaignId ? decksById.get(host.campaignId) : undefined)?.map((d) =>
			deckFrontCode(d.investigator)
		);
		return (host.standalones ?? [])
			.filter((s) => playableAsSideStory('side', s.standalone))
			.map((s) => ({
				play: {
					scenario: s.standalone,
					difficulty: difficultyOf(host),
					date: host.finishDate ?? null,
					resolution: s.resolution ?? null,
					victoryDisplay: s.victoryDisplay ?? null,
					investigators: investigators ?? [],
					hostFamily: familyOf(log),
					...(host.campaignId ? { hostId: host.campaignId } : {}),
					...playersOf(host.playerCount, host.multiHanded, host.hands)
				},
				rec: sideStoryRecord(s, host)
			}));
	});
}

/** Each grouped campaign's achievement families, in the order the chapters list them, with their
 *  group. */
const ACHIEVEMENT_ORDER: ReadonlyMap<string, { index: number; group: CampaignGroup }> = (() => {
	const out = new Map<string, { index: number; group: CampaignGroup }>();
	for (const campaign of GROUPED_CAMPAIGNS) {
		const log = getCampaignLog(campaign);
		const group = campaignGroupOf(campaign);
		if (!log || !group) continue;
		for (const a of achievementsFor(log)) {
			const family = achievementFamilyOf(log, a.def.family);
			if (!out.has(family)) out.set(family, { index: out.size, group });
		}
	}
	return out;
})();

/** The campaigns the profile tracks. A Return-to box stays in when combined: its own achievements
 *  join its base campaign's. */
function trackedCampaignLogs(scope: ProfileScope): CampaignLog[] {
	return GROUPED_CAMPAIGNS.flatMap((campaign) => {
		const log = getCampaignLog(campaign);
		return log && campaignTracked(campaign, scope.trackedProducts) ? [log] : [];
	});
}

/** A list achievement with only these items, earned once they are all ticked. */
function withItemsOnly(e: AchievementTierStats, items: string[]): AchievementTierStats {
	const earned = e.earned || items.every((id) => e.items?.[id] === true);
	return {
		...e,
		def: { ...e.def, items },
		earned,
		earnCount: earned ? Math.max(1, e.earnCount) : 0
	};
}

/** Every tracked campaign's achievements, earned or not, by chapter in release order; a campaign
 *  outside the chapters (played anyway) after them. With `hideTiers`, an achievement that needs a
 *  difficulty outside them is left out, earned or not, from the totals too, and a list keeps only the
 *  items of the tracked ones. */
function buildAchievementsData(
	records: CampaignRecord[],
	hideTiers: Difficulty[] | null,
	listed: readonly CampaignLog[],
	mergeReturnTo: boolean,
	kept: { lineInTheSand: boolean; expertise: boolean }
): ProfileAchievementsData {
	const byFamily = aggregateOfficialTiered(records, listed, mergeReturnTo);
	const families: ProfileFamily[] = [...byFamily.entries()]
		.map(
			([family, all]) =>
				[
					family,
					all.flatMap((e) => {
						if (!kept.lineInTheSand && e.def.lineInTheSand) return [];
						if (!kept.expertise && e.def.expertise) return [];
						if (!hideTiers) return [e];
						// Earned or not, an achievement of untracked difficulties is left out.
						if (needsUntrackedTier(e.def, hideTiers)) return [];
						const items = trackedItems(e.def, hideTiers);
						if (items === null) return [e];
						return items.length ? [withItemsOnly(e, items)] : [];
					})
				] as const
		)
		.filter(([, list]) => list.length > 0)
		.map(([family, list]) => ({
			family,
			name: familyName(family),
			group: ACHIEVEMENT_ORDER.get(family)?.group ?? null,
			earned: list.filter((e) => e.earned).length,
			total: list.length,
			achievements: list.map((e) => ({
				id: e.def.id,
				title: e.en.title,
				text: cleanGlyphText(e.en.text),
				...(e.en.summary ? { summary: e.en.summary } : {}),
				earned: e.earned,
				scope: achievementInferScope(e.def),
				...(e.def.impliedBy ? { partlyInferred: true as const } : {}),
				...(e.def.acrossCampaigns ? { acrossCampaigns: true as const } : {}),
				...(e.def.acrossScenarios ? { acrossScenarios: e.def.acrossScenarios } : {}),
				...(e.highestTally
					? {
							tally: {
								highest: e.highestTally,
								...(e.def.type === 'count' && e.def.max ? { goal: e.def.max } : {})
							}
						}
					: {}),
				...(e.def.scenario ? { scenario: e.def.scenario } : {}),
				...(e.def.returnToOnly ? { returnToOnly: true as const } : {}),
				...(e.def.needsCards ? { needsCards: e.def.needsCards } : {}),
				earnCount: e.earnCount,
				earnedDifficulties: e.earnedDifficulties,
				// List achievements ("There and Back Again"): each item's lifetime state.
				...(e.items && e.def.items
					? {
							items: e.def.items.map((id) => ({
								id,
								label: e.en.items?.[id] ?? id,
								earned: e.items![id] === true
							}))
						}
					: {})
			}))
		}))
		.sort(
			(a, b) =>
				(ACHIEVEMENT_ORDER.get(a.family)?.index ?? Infinity) -
					(ACHIEVEMENT_ORDER.get(b.family)?.index ?? Infinity) || a.name.localeCompare(b.name)
		);
	return { families };
}

// ─── Segment builders ────────────────────────────────────────────────────────

/** Whether the campaign itself is listed (calendar, campaigns played); its stats count either way. */
function archiveVisible(c: DocCampaign): boolean {
	return c.displayInProfile !== 'hidden';
}

/** A campaign the Calendar lists: finished or not, shown in the profile and counted. */
function onCalendar(c: DocCampaign, scope: ProfileScope): boolean {
	return (
		!c.draft &&
		campaignInSubject(c, scope) &&
		archiveVisible(c) &&
		tierTracked(c.difficulty, scope.trackedDifficulties) &&
		campaignTracked(c.campaignCode, scope.trackedProducts)
	);
}

/** Each Calendar campaign written on its log sheet, when the profile shows them. */
function buildLogSheets(
	doc: DatabaseDocument,
	scope: ProfileScope
): Record<string, Record<string, SlotValue>> {
	const out: Record<string, Record<string, SlotValue>> = {};
	if (!scope.showLogSheets) return out;
	for (const c of doc.campaigns) {
		const log = loadCampaignLog(c.campaignCode);
		// An Ending only campaign has no log to write on a sheet.
		if (c.endingOnly || !log || !hasLogSheet(log) || !onCalendar(c, scope)) continue;
		out[c.id] = Object.fromEntries(
			fillSheet(c, log, c.logs, {
				killedAndInsanePhotos: scope.killedAndInsanePhotos,
				epicLines: epicLogLines(doc, c).map((l) => l.text)
			})
		);
	}
	return out;
}

/** A profile's log sheets as a compile with log sheets shown would write them, whatever the setting. */
export function logSheetsFor(
	doc: DatabaseDocument,
	key: string
): Record<string, Record<string, SlotValue>> {
	return buildLogSheets(doc, { ...profileScope(doc, key), showLogSheets: true });
}

/** The listed campaigns and the chronological calendar. A draft is in neither. */
function buildMetaSegment(doc: DatabaseDocument, scope: ProfileScope): MetaSegment {
	const { trackedDifficulties, trackedProducts } = scope;
	const toProfile = (c: DocCampaign): ProfileCampaign => {
		const playerCount = resolvePlayerCount(c.playerCount, c.participants.length);
		return {
			id: c.id,
			title: c.title,
			campaignCode: c.campaignCode,
			difficulty: c.difficulty,
			playerCount,
			...(playerCount === 1 && c.multiHanded ? { multiHanded: true as const } : {}),
			...(playerCount === 1 && numberedHands(c.multiHanded, c.decks)
				? { hands: numberedHands(c.multiHanded, c.decks) }
				: {}),
			finishDate: c.finishDate,
			startDate: c.startDate,
			players: c.participants.map((p) => ({ name: p.name, iconCardCode: p.iconCardCode }))
		};
	};
	const counted = doc.campaigns.filter(
		(c) =>
			!c.draft &&
			c.campaignCode &&
			getCampaignLog(c.campaignCode) &&
			campaignInSubject(c, scope) &&
			tierTracked(c.difficulty, trackedDifficulties) &&
			campaignTracked(c.campaignCode, trackedProducts)
	);
	const campaigns = counted.filter((c) => archiveVisible(c)).map(toProfile);
	const unlisted = counted
		.filter((c) => !archiveVisible(c))
		.map((c) => ({ ...toProfile(c), title: null }));

	const calendar: CalendarEntry[] = [];
	for (const c of doc.campaigns) {
		const log = getCampaignLog(c.campaignCode);
		if (!log || !onCalendar(c, scope)) continue;
		const finish = c.finishDate ?? null;
		const start = c.startDate ?? null;
		const { state, ending } = recordClearState(c);
		calendar.push({
			campaignId: c.id,
			title: c.title,
			campaignCode: c.campaignCode,
			family: familyOf(log),
			difficulty: c.difficulty,
			date: finish ?? start,
			dateKind: finish !== null ? 'finish' : start !== null ? 'start' : null,
			outcome: state,
			ending,
			investigators: [...new Set(c.decks.map((d) => deckFrontCode(d.investigator) as CardCode))]
		});
	}
	calendar.sort((a, b) => (a.date ?? Infinity) - (b.date ?? Infinity));

	const playDates: Record<string, number | null> = {};
	for (const c of allRecords(doc)) {
		if (c.draft || !campaignInSubject(c, scope)) continue;
		playDates[c.id] = c.finishDate ?? c.startDate ?? null;
	}

	return { campaigns, unlisted, calendar, playDates };
}

function buildLogsSegment(doc: DatabaseDocument, scope: ProfileScope): LogsSegment {
	const { trackedProducts, mergeReturnTo, hideReturnTo } = scope;
	const records = filterTrackedRecords(
		subjectRecords(doc, scope),
		scope.trackedDifficulties,
		trackedProducts
	);
	// Every play a count can be behind, by its campaign (a side story is its campaign's). Numbered
	// before anything reads the records: a Return To record is folded once and the fold reused.
	const playIds: string[] = [];
	const playDifficulties: string[] = [];
	const indices = new Map<string, number>();
	const playIndexOf = (id: string | undefined, difficulty: string): number | undefined => {
		if (!id) return undefined;
		let index = indices.get(id);
		if (index === undefined) {
			indices.set(id, (index = playIds.push(id) - 1));
			playDifficulties.push(difficulty);
		}
		return index;
	};
	for (const rec of records) rec.playIndex = playIndexOf(rec.campaignId, difficultyOf(rec));
	/** A play already numbered. */
	const numbered = (id: string | undefined) => (id === undefined ? undefined : indices.get(id));
	const clearGrid = (recs: CampaignRecord[]) =>
		buildFullClearGrid(recs, trackedProducts, mergeReturnTo, hideReturnTo);
	// Side stories count only with their campaign. Without the Standalones section the plays still
	// unlock their reward cards.
	const subjectStandalones = doc.standalones.filter(
		(s) =>
			!s.draft &&
			campaignInSubject(s, scope) &&
			s.source === 'pack' &&
			(scope.trackChallenges || !isChallengeScenario(s.campaignCode, s.scenario))
	);
	const grid = clearGrid(records);
	const inserted = insertedSideStories(doc, records).filter(
		(i) => scope.trackChallenges || !isChallengeScenario('side', i.play.scenario)
	);
	for (const i of inserted) i.rec.playIndex = playIndexOf(i.rec.campaignId, difficultyOf(i.rec));
	const standalonePlays = [
		...subjectStandalones.flatMap((s) => {
			const log = getCampaignLog(s.campaignCode);
			return log
				? [
						{
							key: standaloneKey(s.campaignCode, s.scenario),
							rec: {
								...recordFor(doc, s, log, scope.playerCodes, scope.orthodoxy),
								playIndex: playIndexOf(s.id, s.difficulty)
							}
						}
					]
				: [];
		}),
		...inserted.map((i) => ({ key: standaloneKey('side', i.play.scenario), rec: i.rec }))
	];
	/** Standalone Mode plays alone: the plays before the side stories. */
	const standaloneModePlays = standalonePlays.slice(0, standalonePlays.length - inserted.length);
	const shown = scope.showStandalones;
	const apart = scope.separateStandaloneMode;
	return {
		playIds,
		playDifficulties,
		achievements: scope.showAchievements
			? buildAchievementsData(
					records,
					scope.hideUntrackedAchievements ? scope.trackedDifficulties : null,
					trackedCampaignLogs(scope),
					mergeReturnTo,
					{ lineInTheSand: scope.trackLineInTheSand, expertise: scope.trackExpertise }
				)
			: { families: [] },
		clearGrid: grid,
		winLossRecord: buildWinLossRecord(records, mergeReturnTo, hideReturnTo),
		endings: buildEndings(
			records,
			mergeReturnTo,
			grid.map((r) => r.family)
		),
		scenarios: buildScenarioStats(records, mergeReturnTo),
		scenariosFromLog: buildScenarioStats(records.map(logOnlyRecord), mergeReturnTo),
		standaloneUsage: shown ? buildStandaloneUsage(records, mergeReturnTo) : [],
		// Standalone Archives are not tier/group filtered; side stories follow their campaign's.
		standalones: shown
			? buildStandaloneArchives(
					subjectStandalones,
					cardXpByCode(),
					inserted.map((i) => i.play),
					numbered
				)
			: [],
		standaloneBespoke: shown ? buildStandaloneBespoke(standalonePlays) : {},
		standaloneModeOnly: apart
			? buildStandaloneArchives(subjectStandalones, cardXpByCode(), [], numbered)
			: [],
		standaloneModeOnlyBespoke: apart ? buildStandaloneBespoke(standaloneModePlays) : {},
		// An MLA round counts whichever box its scenario is from, campaign scenarios included.
		majorLeagueArkham: scope.showMajorLeagueArkham
			? buildMajorLeagueArkham(
					doc,
					doc.standalones.filter(
						(s) => s.majorLeagueArkham && !s.draft && campaignInSubject(s, scope)
					)
				)
			: [],
		rewards: buildRewards([...records, ...standalonePlays.map((p) => p.rec)]),
		rewardsFromLog: buildRewards(
			[...records, ...standalonePlays.map((p) => p.rec)].map(logOnlyRecord)
		),
		logSheets: buildLogSheets(doc, scope),
		campaignBespoke: buildBespoke(records, { mergeReturnTo }),
		specialInteractions: buildSpecialInteractions(records, mergeReturnTo),
		playOutcomes: buildPlayOutcomes(records, mergeReturnTo),
		epicCampaignRuns: scope.epicCampaignMode ? buildEpicCampaignRuns(doc, scope) : [],
		ultimatumBoonUsage: buildUltimatumBoonUsage(records, scope.ultimatumsBoons),
		refractionUsage: scope.ultimatumsBoons.refractions
			? buildRefractionUsage(records, mergeReturnTo, {
					resolutions: scope.ultimatumsBoons.refractionResolutions,
					outcomes: scope.ultimatumsBoons.refractionOutcomes
				})
			: {}
	};
}

/** The subject's Epic Campaign Mode runs, most experience first: each investigator's run through an
 *  Epic Campaign that any player of the subject played a deck of, every one of those players credited.
 *  A run stops before a draft campaign. */
function buildEpicCampaignRuns(
	doc: DatabaseDocument,
	scope: ProfileScope
): LogsSegment['epicCampaignRuns'] {
	const runs: LogsSegment['epicCampaignRuns'] = [];
	for (const epic of doc.epics ?? []) {
		for (const run of epicRuns(doc, epic)) {
			const draft = run.findIndex((s) => s.campaign.draft);
			const steps = draft < 0 ? run : run.slice(0, draft);
			const owners = [
				...new Set(steps.flatMap((s) => (s.deck.ownerCode ? [s.deck.ownerCode] : [])))
			];
			if (!steps.length || !owners.some((o) => deckInSubject(o, scope.playerCodes))) continue;
			const campaigns = steps.map((s) => ({
				campaignId: s.campaign.id,
				campaignCode: s.campaign.campaignCode,
				difficulty: s.campaign.difficulty,
				experience: deckExperience(s.deck)
			}));
			const last = steps.at(-1)!;
			const end = deckEnd(last.deck);
			runs.push({
				owners,
				investigator: canonInvestigator(steps[0].deck.investigator.investigatorCode),
				campaigns,
				experience: campaigns.reduce((sum, c) => sum + c.experience, 0),
				...(end ? { end } : {}),
				finishDate: last.campaign.finishDate ?? null
			});
		}
	}
	// Most recent first: hardly anyone has more than one, so a ranking would mostly show "1".
	return runs.sort(
		(a, b) =>
			(b.finishDate ?? -Infinity) - (a.finishDate ?? -Infinity) || b.experience - a.experience
	);
}

/** Investigator code → classes/traits, for special-interaction roster matching. */
let cardLookupCache: CardLookup | null = null;
function cardClassTraitLookup(): CardLookup {
	if (!cardLookupCache) {
		const byCode = new Map<string, { factions: string[]; traits: string[] }>();
		for (const c of getAllCards())
			byCode.set(c.code, { factions: c.cardClass ? cardClasses(c) : [], traits: c.traits ?? [] });
		cardLookupCache = (code) => byCode.get(code);
	}
	return cardLookupCache;
}

/** Everything read from the subject's non-draft decks. */
function buildCardsSegment(doc: DatabaseDocument, who: Who): CardsScan {
	const { playerCodes } = who;
	const cardsInPlay: Record<CardCode, number> = {};
	const investigatorsByCampaign: Record<string, CardCode[]> = {};
	const specialistCodes = specialistCodeSet();
	const specialistUsage: Record<CardCode, Record<CardCode, number>> = {};
	const insightCodes = insightTrackedCodeSet();
	const cantripGroups = coreCantripCards().map((s) => s.codes);
	const insightDecks: InsightDeck[] = [];
	const eligibility = eligibilityAccumulator();
	const spotlight = spotlightAccumulator();
	const customizable = customizableAccumulator();
	const multiClassAccess = multiClassAccessAccumulator();
	const career = deckCareerAccumulator();
	/** The Standalone Archives' decks alone, for the widgets counting Standalone Mode apart. */
	const modeCareer = deckCareerAccumulator();

	/** One deck chain. `playId` is its campaign, or for a free deck the deck itself. */
	function scanDeck(
		deck: Pick<DeckRecord, 'id' | 'ownerCode' | 'investigator' | 'versions' | 'trauma'>,
		play: Pick<DeckInput, 'campaignId' | 'source' | 'teammates'> & { playId: string }
	): void {
		const inv = deckFrontCode(deck.investigator);
		const versions = parseDeckVersions(deck);
		const chain = chainFootprint(versions, insightCodes, cantripGroups);
		if (Object.keys(chain.insightSlots).length) {
			insightDecks.push({
				id: deck.id,
				investigator: inv,
				slots: chain.insightSlots,
				cantripMax: chain.cantripMax
			});
		}
		for (const code of chain.inPlay) {
			cardsInPlay[code] = (cardsInPlay[code] ?? 0) + 1;
			if (specialistCodes.has(code)) {
				const users = (specialistUsage[code] ??= {});
				const canon = canonInvestigator(inv);
				users[canon] = (users[canon] ?? 0) + 1;
			}
		}
		// Without a decklist a deck says nothing about which cards it could have used.
		const checks = versions.length ? eligibility.add(deck.investigator, chain) : {};
		spotlight.add(inv, versions);
		const customized = customizable.add(inv, versions, chain.inPlay, play.playId);
		const access = multiClassAccess.add(deck.investigator, chain);
		const input: DeckInput = {
			id: deck.id,
			owner: deck.ownerCode,
			campaignId: play.campaignId,
			source: play.source,
			investigator: deck.investigator,
			versions,
			checks,
			customized,
			access,
			teammates: play.teammates,
			// Trauma is a campaign's: a standalone or a detached deck has none.
			...(play.source === 'campaign'
				? { trauma: effectiveTrauma(deck.trauma, deck.investigator) ?? undefined }
				: {})
		};
		career.add(input);
		if (play.source === 'standalone') modeCareer.add(input);
	}

	const standaloneIds = new Set(doc.standalones.map((s) => s.id));
	// A card played is a card played: standalone decks count too. A used-once context that
	// lands on a standalone is dropped at assembly.
	for (const c of allRecords(doc)) {
		if (c.draft || !campaignInSubject(c, who)) continue;
		const campaignInvs = subjectInvestigators(c, playerCodes);
		if (campaignInvs.length) investigatorsByCampaign[c.id] = campaignInvs;
		const team = playInvestigators(c.decks);
		for (const deck of c.decks) {
			if (!deckInSubject(deck.ownerCode, playerCodes)) continue;
			const own = canonInvestigator(deckFrontCode(deck.investigator));
			scanDeck(deck, {
				playId: c.id,
				campaignId: c.id,
				source: standaloneIds.has(c.id) ? 'standalone' : 'campaign',
				teammates: team.filter((code) => code !== own)
			});
		}
	}
	const freeDeckDates: Record<string, number | null> = {};
	// A free deck was played by no count of players the profile knows: never solo.
	for (const deck of soloMode(who) ? [] : doc.freeDecks) {
		if (!deckInSubject(deck.ownerCode, playerCodes)) continue;
		freeDeckDates[deck.id] = deck.date;
		scanDeck(deck, {
			playId: deck.id,
			campaignId: null,
			source: 'detached'
		});
	}

	return {
		cardsInPlay,
		investigatorsByCampaign,
		specialistUsage,
		insightDecks,
		eligibilityInsights: eligibility.result(),
		charismaTopDecks: spotlight.charismaTopDecks(),
		relicTopDecks: spotlight.relicTopDecks(),
		customizableUsage: customizable.result(),
		multiClassAccess: multiClassAccess.result(),
		freeDeckDates,
		...career.result(),
		...standaloneModeCards(modeCareer.result())
	};
}

/** What the Standalone Archives' decks alone ran. */
function standaloneModeCards({
	cardStats,
	investigatorDecks
}: ReturnType<ReturnType<typeof deckCareerAccumulator>['result']>) {
	return { standaloneModeCardStats: cardStats, standaloneModeInvestigatorDecks: investigatorDecks };
}

// ─── Signatures (cheap change-detection for the cache) ────────────────────────

/** FNV-1a 32-bit, base36. */
function hashString(s: string): string {
	let h = 0x811c9dc5;
	for (let i = 0; i < s.length; i++) {
		h ^= s.charCodeAt(i);
		h = Math.imul(h, 0x01000193);
	}
	return (h >>> 0).toString(36);
}

function logsToken(c: DocCampaign): string {
	return c.logs
		.map((e) => `${e.key}|${e.section}|${e.args.map((a) => `${a.type}:${a.value}`).join('~')}`)
		.join(';');
}

function metaSig(doc: DatabaseDocument, scope: ProfileScope): string {
	const { trackedDifficulties, trackedProducts } = scope;
	const parts: string[] = [
		scope.playMode,
		[...trackedDifficulties].sort().join(','),
		trackedProducts === null ? 'ALL' : [...trackedProducts].sort().join(',')
	];
	for (const c of doc.campaigns) {
		if (!c.campaignCode || !getCampaignLog(c.campaignCode) || !campaignInSubject(c, scope))
			continue;
		const pids = c.participants.map((p) => `${p.playerCode}:${p.name}:${p.iconCardCode}`).join(',');
		parts.push(
			[
				c.id,
				c.title,
				c.difficulty,
				c.campaignCode,
				c.startDate,
				c.finishDate,
				c.draft,
				c.displayInProfile,
				c.playerCount,
				c.multiHanded ?? false,
				pids,
				logsToken(c)
			].join('§')
		);
	}
	// The standalone plays' dates feed `playDates`.
	for (const s of doc.standalones) {
		if (!campaignInSubject(s, scope)) continue;
		parts.push(['SA', s.id, s.startDate, s.finishDate, s.draft].join('§'));
	}
	return hashString(parts.join('¶'));
}

/** Everything `recordFor` reads from a campaign or standalone record. */
function recordToken(c: DocCampaign): string {
	const manual = c.manualAchievements
		.map((a) => `${a.achievementId}/${a.itemId ?? ''}`)
		.sort()
		.join(',');
	const linked = (c.linkedLog ?? [])
		.map((e) => e.key)
		.sort()
		.join(',');
	const participants = c.participants
		.map((p) => p.playerCode)
		.sort()
		.join(',');
	// The Core-Set purist feat reads every version of every deck.
	const decks = c.decks
		.map((d) =>
			[
				d.ownerCode ?? '',
				d.investigator.investigatorCode,
				d.investigator.alternateFrontCode ?? '',
				d.investigator.alternateBackCode ?? '',
				d.versions.map((v) => v.ahdbJson).join('~'),
				// Epic Campaign Mode runs read who carried on, the experience and how a campaign ended.
				d.epicFresh ? 'F' : '',
				d.experienceEarned ?? '',
				d.trauma ? JSON.stringify(d.trauma) : ''
			].join(':')
		)
		.join('|');
	return [
		c.id,
		c.campaignCode,
		c.difficulty,
		c.draft,
		c.playerCount,
		c.multiHanded ?? false,
		numberedHands(c.multiHanded, c.decks) ?? '',
		c.finishDate ?? '',
		participants,
		linked,
		decks,
		logsToken(c),
		manual,
		JSON.stringify(talliesOf(c)),
		// The Line in the Sand achievements count the Ultimatums; the showcase, the Boons too.
		[...(c.ultimatums ?? [])].sort().join(','),
		[...(c.boons ?? [])].sort().join(',')
	].join('§');
}

/** What only the log sheet reads beyond `recordToken`: whether the campaign is shown, each deck's
 *  trauma, each player's name, and the Epic Campaign Mode lines, which read the campaigns before. */
function sheetToken(doc: DatabaseDocument, c: DocCampaign): string {
	return [
		'LS',
		c.id,
		c.endingOnly === true,
		c.displayInProfile,
		c.participants.map((p) => `${p.playerCode}=${p.name}`).join(','),
		c.decks.map((d) => JSON.stringify(d.trauma ?? null)).join('|'),
		epicLogLines(doc, c)
			.map((l) => l.text)
			.join('|')
	].join('§');
}

function logsSig(doc: DatabaseDocument, scope: ProfileScope): string {
	const { trackedProducts, trackedDifficulties, mergeReturnTo, hideReturnTo } = scope;
	const parts: string[] = [
		`mode:${scope.playMode}`,
		trackedProducts === null ? 'ALL' : [...trackedProducts].sort().join(','),
		[...trackedDifficulties].sort().join(','),
		`merge:${mergeReturnTo ? 1 : 0}:${hideReturnTo ? 1 : 0}`,
		`achievements:${scope.showAchievements ? 1 : 0}:${scope.hideUntrackedAchievements ? 1 : 0}:${scope.trackLineInTheSand ? 1 : 0}:${scope.trackExpertise ? 1 : 0}`,
		`standalones:${scope.showStandalones ? 1 : 0}:${scope.separateStandaloneMode ? 1 : 0}:${scope.trackChallenges ? 1 : 0}:${scope.showMajorLeagueArkham ? 1 : 0}`,
		`logSheets:${scope.showLogSheets ? 1 : 0}:${scope.killedAndInsanePhotos ? 1 : 0}`,
		`orthodoxy:${scope.orthodoxy.withoutTabooCards ? 1 : 0}:${scope.orthodoxy.mode}`,
		`epic:${scope.epicCampaignMode ? 1 : 0}`,
		`ub:${Object.values(scope.ultimatumsBoons)
			.flatMap((v) => (typeof v === 'boolean' ? [v] : Object.values(v)))
			.map((on) => (on ? 1 : 0))
			.join('')}`,
		// Epic Campaigns: which campaigns, in order, and the Ultimatums they share.
		...(doc.epics ?? []).map((e) =>
			[
				'E',
				e.id,
				e.campaignIds.join(','),
				[...(e.ultimatums ?? [])].sort().join(','),
				[...(e.boons ?? [])].sort().join(',')
			].join('§')
		)
	];
	for (const c of doc.campaigns) {
		if (!c.campaignCode || !getCampaignLog(c.campaignCode) || !campaignInSubject(c, scope))
			continue;
		parts.push(recordToken(c));
		if (scope.showLogSheets) parts.push(sheetToken(doc, c));
	}
	for (const s of doc.standalones) {
		if (!campaignInSubject(s, scope)) continue;
		parts.push(
			[
				'SA',
				s.scenario,
				s.source,
				recordToken(s),
				s.majorLeagueArkham ? JSON.stringify(s.majorLeagueArkham) : ''
			].join('§')
		);
	}
	return hashString(parts.join('¶'));
}

/** A deck's owner, investigator choices and every version. */
function deckToken(
	d: Pick<DeckRecord, 'id' | 'ownerCode' | 'investigator' | 'versions' | 'trauma'>
): string {
	const inv = d.investigator;
	return [
		d.id,
		d.ownerCode ?? '',
		inv.investigatorCode,
		inv.alternateFrontCode ?? '',
		inv.alternateBackCode ?? '',
		inv.factionSelected ?? '',
		inv.faction1 ?? '',
		inv.faction2 ?? '',
		inv.optionSelected ?? '',
		inv.deckSizeSelected ?? '',
		d.versions.map((v) => `${v.sequenceIndex}:${v.ahdbJson}`).join('~'),
		d.trauma ? JSON.stringify(d.trauma) : ''
	].join('§');
}

function cardsSig(doc: DatabaseDocument, who: Who): string {
	const { playerCodes } = who;
	const parts: string[] = [who.playMode];
	for (const c of allRecords(doc)) {
		if (c.draft || !campaignInSubject(c, who)) continue;
		let own = false;
		for (const d of c.decks) {
			if (!deckInSubject(d.ownerCode, playerCodes)) continue;
			own = true;
			parts.push([c.id, deckToken(d)].join('§'));
		}
		// Its decks' teammates are anyone's.
		if (own) parts.push(['T', c.id, playInvestigators(c.decks).join(',')].join('§'));
	}
	for (const d of soloMode(who) ? [] : doc.freeDecks) {
		if (!deckInSubject(d.ownerCode, playerCodes)) continue;
		parts.push(['F', d.id, d.date ?? '', deckToken(d)].join('§'));
	}
	return hashString(parts.join('¶'));
}

/** The three segment signatures for a subject; an unchanged signature skips the rebuild. */
export function segmentSignatures(
	doc: DatabaseDocument,
	key: string
): { meta: string; logs: string; cards: string } {
	const scope = profileScope(doc, key);
	return {
		meta: metaSig(doc, scope),
		logs: logsSig(doc, scope),
		cards: cardsSig(doc, scope)
	};
}

export function buildMetaSegmentFor(doc: DatabaseDocument, key: string): MetaSegment {
	return buildMetaSegment(doc, profileScope(doc, key));
}

export function buildLogsSegmentFor(doc: DatabaseDocument, key: string): LogsSegment {
	return buildLogsSegment(doc, profileScope(doc, key));
}

export function buildCardsSegmentFor(doc: DatabaseDocument, key: string): CardsScan {
	return buildCardsSegment(doc, profileScope(doc, key));
}

// ─── Assembly ────────────────────────────────────────────────────────────────

/** A subject's display identity; cheap, so assembled fresh rather than cached. */
export function buildSubjectIdentity(doc: DatabaseDocument, subjectKey: string): ProfileSubject {
	// A solo play view is its player's.
	const key = parseSubjectKey(subjectKey).code;
	if (key === ACCOUNT_SUBJECT) {
		return {
			kind: 'account',
			playerCode: ACCOUNT_SUBJECT,
			name: m.profiles_account_name(),
			iconCardCode: '',
			members: []
		};
	}
	const player = findPlayer(doc, key);
	if (player) {
		return {
			kind: 'player',
			playerCode: key,
			name: player.name,
			iconCardCode: player.iconCardCode,
			members: []
		};
	}
	const group = findPlayGroup(doc, key);
	if (group) {
		const members = group.memberCodes.map((u) => {
			const m = findPlayer(doc, u);
			return { name: m?.name ?? '?', iconCardCode: m?.iconCardCode ?? null };
		});
		return { kind: 'group', playerCode: key, name: group.name, iconCardCode: null, members };
	}
	return { kind: 'unknown', playerCode: key, name: '', iconCardCode: null, members: [] };
}

/** The player codes of a group subject's `members`, in their order; empty for any other subject. */
export function subjectMemberCodes(doc: DatabaseDocument, subjectKey: string): string[] {
	const key = parseSubjectKey(subjectKey).code;
	if (key === ACCOUNT_SUBJECT || findPlayer(doc, key)) return [];
	return findPlayGroup(doc, key)?.memberCodes ?? [];
}

/** Joins each card used once with the campaign of its one deck; a deck of a campaign that is not
 *  listed (or of a Standalone Archive) is left out. */
function resolveUsedOnce(
	raw: Record<CardCode, UsedOnceContext>,
	campaigns: ProfileCampaign[],
	memberCodes: string[]
): UsedOnceMap {
	const byId = new Map(campaigns.map((c) => [c.id, c]));
	const out: UsedOnceMap = {};
	for (const [code, ctx] of Object.entries(raw)) {
		const camp = ctx.campaignId ? byId.get(ctx.campaignId) : undefined;
		if (!camp || !ctx.campaignId) continue;
		const member = ctx.owner ? memberCodes.indexOf(ctx.owner) : -1;
		out[code] = {
			investigator: ctx.investigator,
			...(member < 0 ? {} : { member }),
			campaignId: ctx.campaignId,
			campaignCode: camp.campaignCode,
			campaignTitle: camp.title,
			difficulty: camp.difficulty,
			finishDate: camp.finishDate
		};
	}
	return out;
}

/** Lifetime headline totals; spans the logs and cards segments, so it is summed at assembly. */
function buildProfileSummary(
	logs: LogsSegment,
	cards: CardsScan,
	investigatorsPlayed: number
): ProfileSummary {
	const wl = logs.winLossRecord;
	const clearedByDifficulty: Record<string, number> = {};
	for (const r of logs.clearGrid)
		for (const [difficulty, outcome] of Object.entries(r.byDifficulty))
			if (outcome === 'cleared')
				clearedByDifficulty[difficulty] = (clearedByDifficulty[difficulty] ?? 0) + 1;
	return {
		campaignPlays: wl.reduce((n, r) => n + r.plays, 0),
		campaignWins: wl.reduce((n, r) => n + r.wins, 0),
		campaignsPlayed: wl.filter((r) => r.plays > 0).length,
		campaignsTracked: logs.clearGrid.length,
		campaignsCleared: logs.clearGrid.filter((r) =>
			Object.values(r.byDifficulty).some((s) => s === 'cleared')
		).length,
		campaignsClearedByDifficulty: clearedByDifficulty,
		achievementsEarned: logs.achievements.families.reduce((n, f) => n + f.earned, 0),
		achievementsTotal: logs.achievements.families.reduce((n, f) => n + f.total, 0),
		investigatorsPlayed,
		cardsPlayed: Object.keys(cards.cardStats).length,
		standalonePlays: logs.standaloneUsage.reduce((n, r) => n + r.totalPlays, 0)
	};
}

/** Recombine three cached or fresh segments into the page payload. Fields share references with
 *  the segments, so the payload is read-only. */
export function assemblePayload(
	seg: { meta: MetaSegment; logs: LogsSegment; cards: CardsScan },
	settings: ProfileSettings,
	subject: ProfileSubject,
	/** The player codes of the subject's `members`, in their order. */
	memberCodes: string[],
	/** The payload is a player's solo play view. */
	soloView = false
): ProfilePayload {
	const {
		investigatorsByCampaign,
		usedOnceRaw,
		decks,
		freeDeckDates,
		investigatorDecks,
		standaloneModeInvestigatorDecks,
		standaloneModeCardStats,
		...cards
	} = seg.cards;
	const { playDates: campaignDates, unlisted, ...meta } = seg.meta;
	// A campaign kept off the lists still names its decks, as a stripped name does.
	const named = [...seg.meta.campaigns, ...unlisted];
	// Campaign and free deck ids are both random UUIDs, so one map holds every play's date.
	const playDates = { ...campaignDates, ...freeDeckDates };
	const { playOutcomes, ...logs } = seg.logs;
	const history = buildDeckHistory({
		decks,
		investigatorDecks,
		campaigns: named,
		playDates,
		playOutcomes,
		showTrauma: settings.showTrauma,
		memberCodes
	});
	const modeApart = shows('standaloneMode', settings);
	const payload: ProfilePayload = {
		...meta,
		...logs,
		...cards,
		...history,
		standaloneModeCardStats: modeApart ? standaloneModeCardStats : {},
		standaloneModeInvestigatorCareers: modeApart
			? standaloneModeCareers(history.deckHistory, standaloneModeInvestigatorDecks)
			: [],
		insightDecks: namedInsightDecks(seg.cards.insightDecks, history.deckHistory),
		subject,
		soloView,
		summary: buildProfileSummary(seg.logs, seg.cards, history.investigatorCareers.length),
		specialInteractions: resolveSpecialInteractions(
			seg.logs.specialInteractions,
			investigatorsByCampaign,
			cardClassTraitLookup()
		),
		usedOnce: resolveUsedOnce(usedOnceRaw, named, memberCodes),
		epicCampaignRuns: seg.logs.epicCampaignRuns.map(({ owners, ...run }) => {
			const members = owners.map((o) => memberCodes.indexOf(o)).filter((i) => i >= 0);
			return members.length ? { ...run, members } : run;
		}),
		customizableUsage: customizableUsage(seg.cards.customizableUsage, playDates),
		settings
	};
	return settings.stripOnlyOnCompile ? payload : stripPayload(payload, settings);
}

/** Build a subject's payload fresh, bypassing the cache. */
export function buildSubjectPayload(doc: DatabaseDocument, key: string): ProfilePayload {
	return assemblePayload(
		{
			meta: buildMetaSegmentFor(doc, key),
			logs: buildLogsSegmentFor(doc, key),
			cards: buildCardsSegmentFor(doc, key)
		},
		layoutsShown(resolveProfileSettings(doc.profileSettings)),
		buildSubjectIdentity(doc, key),
		subjectMemberCodes(doc, key),
		parseSubjectKey(key).view !== null
	);
}
