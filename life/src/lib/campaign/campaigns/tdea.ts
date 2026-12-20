/** The Dream-Quest (The Dream-Eaters A): the Evidence of Kadath scoreboard and each scenario's
 *  logged decisions. The threads shared with The Web of Dreams ride on `shared`. */
import { tallyNotes, tallyPlays, type Play } from '../records/play';
import { rankPlays, type RankedPlays } from '../records/play-ref';
import { bumpTally, emptyTally, type Tally } from '../utils/tally';
import {
	defineCampaignBuilder,
	tallyFinaleEndings,
	type CampaignBlobBase,
	type FinaleEnding
} from './define';
import { buildTdeShared, TDEA_FAMILY, type CampaignTdeShared } from './tde-shared';

const EVIDENCE = 'evidence_of_kadath';
const FINALE = 'where_gods_dwell';

/** The Search for Kadath's Dreamlands regions, by the hidden log entry each writes on arrival. */
const REGION_OF: Record<string, string> = {
	'hidden.oriab': 'oriab',
	'hidden.minar': 'minar',
	'hidden.forbidden_lands': 'forbidden_lands',
	'hidden.timeless_realm': 'timeless_realm'
};

const SEARCH = 'the_search_for_kadath';
const LEGS = [1, 2, 3, 4];

/** The regions a play sailed to, in order: the Extra answers (Region sailed to first, second…), or
 *  without them the order its log has the regions in, as ArkhamCards writes each region's entry
 *  when the play travels there. */
function routeOf(p: Play): string[] {
	const asked = LEGS.map((n) => p.choice(SEARCH, `route_${n}`)).filter((r): r is string => !!r);
	return asked.length ? asked : logRouteOf(p);
}

/** The regions in the order the play's log has them. */
function logRouteOf(p: Play): string[] {
	return [...(p.rec.recorded.recordedLogs ?? [])].flatMap((k) =>
		REGION_OF[k] ? [REGION_OF[k]] : []
	);
}

/** Each route sailed, most plays first. */
function tallyRoutes(plays: readonly Play[], read = routeOf): KadathRoute[] {
	const byRoute = new Map<string, KadathRoute>();
	for (const p of plays) {
		const regions = read(p);
		if (!regions.length) continue;
		const key = regions.join('>');
		let route = byRoute.get(key);
		if (!route) byRoute.set(key, (route = { regions, plays: emptyTally() }));
		bumpTally(route.plays, p);
	}
	return [...byRoute.values()].sort(
		(a, b) => b.plays.total - a.plays.total || a.regions.length - b.regions.length
	);
}

export interface KadathRoute {
	/** Region ids in the order they were sailed to. */
	regions: string[];
	plays: Tally;
}

/** The Black Cat interlude's four answers, by the Campaign Note each records. */
export const TDEA_CAT_MESSAGES = [
	'black_cat_delivered_news',
	'black_cat_shared_knowledge_of_the_dreamlands',
	'black_cat_warned_the_others',
	'threaten_black_cat'
] as const;
export type TdeaCatMessage = (typeof TDEA_CAT_MESSAGES)[number];

const BEYOND_GATES = 'beyond_the_gates_of_sleep';
const BEYOND_GATES_NOTES = [
	'strayed_from_the_path',
	'parleyed_with_zoogs',
	'cats_collected_their_tribute',
	'saved_by_randolph_carter'
];

export interface CampaignTdea extends CampaignBlobBase {
	shared: CampaignTdeShared;
	/** Each Evidence of Kadath at Where the Gods Dwell removes one clue from the Onyx Gates: the 3
	 *  plays per difficulty that brought the most there. */
	mostEvidence: RankedPlays;
	/** The other notes Beyond the Gates of Sleep records each follow from its resolution. */
	beyondGates: {
		strayedFromPath: Tally;
		/** Plays of the scenario that did not stray from the path. */
		keptToPath: Tally;
		parleyedWithZoogs: Tally;
		catsCollectedTribute: Tally;
		savedByRandolph: Tally;
	};
	/** The Black Cat, the interlude before The Search for Kadath (interconnected plays only). */
	blackCatInterlude: {
		dreamersGrowWeaker: Tally;
		dreamersAreStrong: Tally;
		/** The first message given to the cat, in the guide's order: each choice and its plays. */
		messages: { id: TdeaCatMessage; plays: Tally }[];
	};
	searchForKadath: {
		routes: KadathRoute[];
		/** The same from the log's order alone, for the log-only view. */
		logRoutes: KadathRoute[];
		forcedIntoTemple: Tally;
		brokeLawOfUlthar: Tally;
	};
	whereTheGodsDwell: {
		/** One ending per play, best first: banishing Nyarlathotep or escaping him is followed by the
		 *  dreamers waking, staying in the Dreamlands or going beneath the monastery. */
		endings: FinaleEnding[];
		/** Recorded at Interlude II: The Oneironauts. */
		knowAnotherPath: Tally;
		/** Plays that reached the finale while the black cat knew the truth and the investigators
		 *  possessed the Silver Key: what the act asks before Nyarlathotep's true shape appears to be
		 *  fought, whichever resolution followed. */
		truthAndSilverKey: Tally;
	};
}

/** The Evidence a play brought to Where the Gods Dwell; null before it got there. */
const evidenceAtFinale = (p: Play) =>
	p.resolution(FINALE) === undefined ? null : (p.count(EVIDENCE) ?? 0);

export const buildTdea = defineCampaignBuilder<CampaignTdea>(TDEA_FAMILY, (plays, log) => {
	return {
		shared: buildTdeShared(plays, TDEA_FAMILY),
		mostEvidence: rankPlays(plays, evidenceAtFinale, { order: 'most' }),
		beyondGates: {
			...tallyNotes(plays, {
				strayedFromPath: 'strayed_from_the_path',
				parleyedWithZoogs: 'parleyed_with_zoogs',
				catsCollectedTribute: 'cats_collected_their_tribute',
				savedByRandolph: 'saved_by_randolph_carter'
			}),
			keptToPath: tallyPlays(
				plays,
				(p) =>
					(p.resolution(BEYOND_GATES) !== undefined || BEYOND_GATES_NOTES.some((n) => p.has(n))) &&
					!p.has('strayed_from_the_path')
			)
		},
		blackCatInterlude: {
			dreamersGrowWeaker: tallyPlays(plays, (p) => p.has('dreamers_grow_weaker')),
			dreamersAreStrong: tallyPlays(
				plays,
				(p) =>
					p.has('hidden.interconnected_campaign') &&
					TDEA_CAT_MESSAGES.some((n) => p.has(n)) &&
					!p.has('dreamers_grow_weaker')
			),
			messages: TDEA_CAT_MESSAGES.map((id) => ({ id, plays: tallyPlays(plays, (p) => p.has(id)) }))
		},
		searchForKadath: {
			routes: tallyRoutes(plays),
			logRoutes: tallyRoutes(plays, logRouteOf),
			...tallyNotes(plays, {
				forcedIntoTemple: 'forced_way_into_temple',
				brokeLawOfUlthar: 'broken_the_law_of_ulthar'
			})
		},
		whereTheGodsDwell: {
			endings: tallyFinaleEndings(plays, log, [
				{ id: 'banished', resolutions: ['R2'], ending: 'dreamers_banished_nyarlathotep' },
				{ id: 'awoke', resolutions: ['R1', 'R2'], ending: 'dreamers_awoke' },
				{
					id: 'stayed',
					resolutions: ['R1', 'R2'],
					ending: 'dreamers_stayed_in_dreamlands_forever'
				},
				{
					id: 'monastery',
					resolutions: ['R1', 'R2'],
					ending: 'dreamers_traveled_beneath_the_monastery'
				},
				{
					id: 'invasion',
					resolutions: ['no_resolution_defeated'],
					ending: 'nyarlathoteps_invasion_has_begun'
				}
			]),
			...tallyNotes(plays, { knowAnotherPath: 'dreamers_know_of_another_path' }),
			truthAndSilverKey: tallyPlays(
				plays,
				(p) =>
					p.resolution(FINALE) !== undefined &&
					p.has('black_cat_knows_the_truth') &&
					p.has('possess_silver_key')
			)
		}
	};
});
