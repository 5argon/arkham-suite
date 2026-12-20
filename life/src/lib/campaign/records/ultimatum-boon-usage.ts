/** Which Ultimatums, Boons and Refractions the plays had, for the profile to showcase. */
import { getCampaignLog } from '@5argon/arkham-campaign-data';
import { playEnding } from '../outcomes/clear-status';
import { bumpTally, ensureTally, emptyTally, recentFirst, type Tally } from '../utils/tally';
import type { CampaignRecord } from './campaign-record';
import { recordsByFamily } from './campaign-family';
import { difficultyOf } from './play';
import { isRefractionId, ultimatumBoonOptions } from './ultimatums-boons';

/** How many of the campaigns that had one are shown by their icons. */
export const RECENT_CAMPAIGNS = 3;

/** A general Ultimatum or Boon and the campaigns that had it. */
export interface UltimatumBoonUse {
	/** kohaku `Ultimatum` or `Boon` id. */
	id: string;
	kind: 'ultimatum' | 'boon';
	/** The campaigns that had it, by difficulty, with their plays for the count to list. */
	tally: Tally;
	/** The latest {@link RECENT_CAMPAIGNS} of them, newest first. */
	recent: string[];
}

/** One of a campaign's Refractions and the plays that had it. */
export interface RefractionUse {
	/** kohaku `Refraction` id. */
	id: string;
	kind: 'ultimatum' | 'boon';
	/** The scenario it is made for, as the campaign log names it; absent for the whole campaign. */
	scenario?: string;
	/** The campaigns that had it, by difficulty, with their plays for the count to list; for a
	 *  scenario's own, only those that played that scenario. Zero for one never used. */
	tally: Tally;
	/** With resolutions tracked for its kind: each resolution reached in those plays → how many
	 *  times. */
	resolutions?: Record<string, number>;
	/** A whole-campaign one with the endings tracked for its kind: each campaign ending those plays
	 *  reached, by its log key. A scenario's own never has them. */
	endings?: Record<string, Tally>;
}

/** The general Ultimatums and Boons the plays had, most used first: the kinds asked for, never a
 *  Refraction. A play's Ultimatums include the Orthodoxy Compile Settings count for it. */
export function buildUltimatumBoonUsage(
	records: readonly CampaignRecord[],
	show: { ultimatums: boolean; boons: boolean }
): UltimatumBoonUse[] {
	const uses = new Map<string, { kind: UltimatumBoonUse['kind']; plays: Plays }>();
	const add = (id: string, kind: UltimatumBoonUse['kind'], rec: CampaignRecord) => {
		if (isRefractionId(id)) return;
		const use = uses.get(id) ?? { kind, plays: new Plays() };
		use.plays.add(rec);
		uses.set(id, use);
	};
	for (const rec of records) {
		if (show.ultimatums) for (const id of rec.recorded.ultimatums ?? []) add(id, 'ultimatum', rec);
		if (show.boons) for (const id of rec.boons ?? []) add(id, 'boon', rec);
	}
	return [...uses.entries()]
		.map(([id, { kind, plays }]) => ({ id, kind, ...plays.done() }))
		.sort(
			(a, b) =>
				b.tally.total - a.tally.total ||
				(a.kind === b.kind ? 0 : a.kind === 'ultimatum' ? -1 : 1) ||
				a.id.localeCompare(b.id)
		);
}

/** The campaigns one was used in, each once. */
class Plays {
	#tally = emptyTally();
	#campaigns = new Map<string, number | null>();

	add(rec: CampaignRecord): void {
		if (!rec.campaignId || this.#campaigns.has(rec.campaignId)) return;
		this.#campaigns.set(rec.campaignId, rec.finishDate ?? null);
		bumpTally(this.#tally, { difficulty: difficultyOf(rec), rec });
	}

	done(): { tally: Tally; recent: string[] } {
		const dated = [...this.#campaigns].map(([id, finishDate]) => ({ id, finishDate }));
		return {
			tally: this.#tally,
			recent: recentFirst(dated, RECENT_CAMPAIGNS).map((c) => c.id)
		};
	}
}

/** The resolution a play reached in a scenario, its Return To's id read too. */
const reachedIn = (rec: CampaignRecord, scenario: string): string | undefined =>
	rec.scenarioResolutions?.[scenario] ?? rec.scenarioResolutions?.[`return_to_${scenario}`];

/** Each campaign family's Refractions, every one of them in the campaign's order, used or not. A
 *  whole-campaign one counts the plays that had it; a scenario's own, the plays that had it and played
 *  that scenario. `track.resolutions` adds the resolutions those plays reached in a scenario's own, and
 *  `track.outcomes` the campaign endings they reached under a whole-campaign one, each for the kinds
 *  it names. */
export function buildRefractionUsage(
	records: readonly CampaignRecord[],
	mergeReturnTo: boolean,
	track: {
		resolutions: { ultimatum: boolean; boon: boolean };
		outcomes: { ultimatum: boolean; boon: boolean };
	}
): Record<string, RefractionUse[]> {
	const out: Record<string, RefractionUse[]> = {};
	for (const [family, group] of recordsByFamily(records, mergeReturnTo)) {
		const codes = [...new Set(group.recs.map((r) => r.campaignCode))];
		const offered = ultimatumBoonOptions(codes).refractions;
		if (!offered.length) continue;
		out[family] = offered.map((o) => {
			const scenario = o.refraction?.scenario;
			const plays = new Plays();
			const resolutions: Record<string, number> = {};
			const endings: Record<string, Tally> | undefined =
				track.outcomes[o.kind] && !scenario ? {} : undefined;
			for (const rec of group.recs) {
				const had = (o.kind === 'ultimatum' ? rec.recorded.ultimatums : rec.boons) ?? [];
				if (!rec.campaignId || !had.includes(o.id)) continue;
				const reached = scenario ? reachedIn(rec, scenario) : undefined;
				if (scenario && !reached) continue;
				plays.add(rec);
				if (reached) resolutions[reached] = (resolutions[reached] ?? 0) + 1;
				if (endings) {
					const log = getCampaignLog(rec.campaignCode);
					const ending = log ? playEnding(log, rec.recorded, rec) : null;
					if (ending)
						bumpTally(ensureTally(endings, ending.key), { difficulty: difficultyOf(rec), rec });
				}
			}
			const use: RefractionUse = { id: o.id, kind: o.kind, tally: plays.done().tally };
			if (scenario) use.scenario = scenario;
			if (track.resolutions[o.kind] && scenario) use.resolutions = resolutions;
			if (endings) use.endings = endings;
			return use;
		});
	}
	return out;
}
