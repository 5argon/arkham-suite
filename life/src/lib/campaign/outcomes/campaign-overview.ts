/** One square per campaign for the profile's bird's-eye view: lit once a win is recorded on the
 *  difficulties in view, marked with the highest of them, ringed when the best ending was reached. */
import type { CampaignGroup, DifficultyTier } from '../profile/profile-settings';
import { ALL_TIERS } from '../profile/profile-settings';
import { slugForFamily } from '../profile/profile-slugs';
import { campaignGroupOf } from '../utils/campaign-group';
import type { ProfileCampaign } from '$lib/profile/profile-types';
import {
	ENDING_KIND_ORDER,
	type CampaignEndings,
	type ClearGridRow,
	type EndingKind,
	type WinLossRecord
} from './clear-status';

export interface OverviewEnding {
	text: string;
	kind: EndingKind;
	/** Plays that reached it, on the difficulties in view; 0 for one never reached. */
	count: number;
	/** Known only from an Extra-tab input. */
	nonLog?: boolean;
}

export interface OverviewTile {
	family: string;
	name: string;
	group: CampaignGroup | null;
	/** Plays on the difficulties in view, finished or not. */
	plays: number;
	playsByTier: Partial<Record<DifficultyTier, number>>;
	/** Plays won on the difficulties in view. */
	wins: number;
	winsByTier: Partial<Record<DifficultyTier, number>>;
	/** The Return-to box's share of `plays` and `wins`, when it is combined into this campaign. */
	returnTo: { plays: number; wins: number } | null;
	lit: boolean;
	/** The hardest difficulty won, of those in view. */
	topTier: DifficultyTier | null;
	/** A play reached the best ending of the version it was played in. */
	bestReached: boolean;
	/** Every ending the campaign offers, best kind first. */
	endings: OverviewEnding[];
}

/**
 * The tiles of every owned or played campaign. `tiers` are the tracked difficulties; `focus` narrows
 * the view to one of them. Plays on untracked difficulties are already left out of the rows.
 */
export function campaignOverview(
	rows: readonly ClearGridRow[],
	winLoss: readonly WinLossRecord[],
	endings: readonly CampaignEndings[],
	tiers: readonly DifficultyTier[],
	focus: DifficultyTier | null = null
): OverviewTile[] {
	const inView = ALL_TIERS.filter((t) => (focus ? t === focus : tiers.includes(t)));
	const records = new Map(winLoss.map((r) => [r.family, r]));
	const endingsOf = new Map(endings.map((e) => [e.family, e.endings]));
	const sum = (by: Partial<Record<DifficultyTier, number>>) =>
		Object.values(by).reduce((a, b) => a + (b ?? 0), 0);
	return rows
		.filter((r) => r.owned || r.plays > 0)
		.map((row): OverviewTile => {
			const record = records.get(row.family);
			const playsByTier: OverviewTile['playsByTier'] = {};
			const winsByTier: OverviewTile['winsByTier'] = {};
			let best = 0;
			let rtPlays = 0;
			let rtWins = 0;
			for (const t of inView) {
				const r = record?.byTier[t];
				if (r?.plays) playsByTier[t] = r.plays;
				if (r?.wins) winsByTier[t] = r.wins;
				best += r?.best ?? 0;
				rtPlays += record?.returnTo?.byTier[t]?.plays ?? 0;
				rtWins += record?.returnTo?.byTier[t]?.wins ?? 0;
			}
			const wins = sum(winsByTier);
			const all = (endingsOf.get(row.family) ?? [])
				.map((e) => ({
					text: e.text,
					kind: e.kind,
					count: inView.reduce((n, t) => n + (e.tally.byTier[t] ?? 0), 0),
					...(e.nonLog ? { nonLog: true } : {})
				}))
				.sort((a, b) => ENDING_KIND_ORDER.indexOf(a.kind) - ENDING_KIND_ORDER.indexOf(b.kind));
			return {
				family: row.family,
				name: row.name,
				group: campaignGroupOf(slugForFamily(row.family)),
				plays: sum(playsByTier),
				playsByTier,
				wins,
				winsByTier,
				returnTo: record?.returnTo ? { plays: rtPlays, wins: rtWins } : null,
				lit: wins > 0,
				topTier: [...inView].reverse().find((t) => winsByTier[t]) ?? null,
				bestReached: best > 0,
				endings: all
			};
		});
}

export interface OverviewSummary {
	/** Campaigns started on the difficulties in view. */
	started: number;
	/** The earliest and latest dates among them. */
	first: number | null;
	latest: number | null;
	/** Campaigns started per tracked difficulty, whatever the view. */
	byTier: Partial<Record<DifficultyTier, number>>;
	/** Each play counted once, at the best ending level it reached: best, another win, a special
	 *  ending or a loss. */
	levels: Record<EndingKind, number>;
	/** Campaigns per player count, fewest players first, a multi-handed solo after a true solo;
	 *  null for an unknown count. */
	byPlayers: { players: number | null; multiHanded: boolean; count: number }[];
}

export function overviewSummary(
	campaigns: readonly ProfileCampaign[],
	winLoss: readonly WinLossRecord[],
	tiers: readonly DifficultyTier[],
	focus: DifficultyTier | null = null
): OverviewSummary {
	const inView = ALL_TIERS.filter((t) => (focus ? t === focus : tiers.includes(t)));
	const played = campaigns.filter((c) => !c.draft);
	const shown = played.filter((c) => (inView as string[]).includes(c.difficulty));
	const dates = shown.flatMap((c) =>
		[c.startDate, c.finishDate].filter((d): d is number => d !== null)
	);
	const byTier: OverviewSummary['byTier'] = {};
	for (const t of ALL_TIERS) {
		if (!tiers.includes(t)) continue;
		const n = played.filter((c) => c.difficulty === t).length;
		if (n) byTier[t] = n;
	}
	const levels: Record<EndingKind, number> = { best: 0, win: 0, special: 0, loss: 0 };
	for (const r of winLoss)
		for (const t of inView) {
			const tier = r.byTier[t];
			if (!tier) continue;
			levels.best += tier.best;
			levels.win += Math.max(0, tier.wins - tier.best);
			levels.special += tier.special;
			levels.loss += tier.losses;
		}
	const players = new Map<
		string,
		{ players: number | null; multiHanded: boolean; count: number }
	>();
	for (const c of shown) {
		const multiHanded = c.multiHanded === true;
		const key = `${c.playerCount}|${multiHanded}`;
		const entry = players.get(key) ?? { players: c.playerCount, multiHanded, count: 0 };
		entry.count++;
		players.set(key, entry);
	}
	return {
		started: shown.length,
		first: dates.length ? Math.min(...dates) : null,
		latest: dates.length ? Math.max(...dates) : null,
		byTier,
		levels,
		byPlayers: [...players.values()].sort(
			(a, b) =>
				(a.players ?? Infinity) - (b.players ?? Infinity) ||
				Number(a.multiHanded) - Number(b.multiHanded)
		)
	};
}
