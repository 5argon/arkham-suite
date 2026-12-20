import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { Scenario, StandaloneScenario } from '@5argon/arkham-kohaku';
import { mlaBasicWeakness, mlaMetricMaxPoints, mlaSeasons } from '../src/index.js';

// Card data the sites ship, for codes, deck sizes and XP.
const cardsPath = fileURLToPath(new URL('../../starter/src/lib/data/cards.json', import.meta.url));
const taboosPath = fileURLToPath(new URL('../../starter/src/lib/data/taboos.json', import.meta.url));
type Card = {
	code: string;
	name: string;
	xp?: number | null;
	type_code: string;
	subtype_code?: string | null;
	deck_requirements?: string;
	restrictions?: string | null;
	myriad?: boolean | null;
	exceptional?: boolean | null;
	permanent?: boolean | null;
};
const cards = new Map<string, Card>((JSON.parse(readFileSync(cardsPath, 'utf8')) as Card[]).map((c) => [c.code, c]));
const taboos = JSON.parse(readFileSync(taboosPath, 'utf8')) as { code: string; cards: string | { code: string; xp?: number; exceptional?: boolean }[] }[];

/** Cards whose text changes deck size. Permanent cards never count toward it. */
const DECK_SIZE_CHANGE: Record<string, number> = {
	'07303': 5, // Ancestral Knowledge: "Your deck size is increased by 5."
	'06167': 5, // Versatile: "You get +5 Deck Size."
	'12181': 5, // Collector
	'08031': 15, // Forced Learning
	'09077': 10, // Underworld Market
	'08046': -5, // Underworld Support
};

const scenarioValues = new Set<string>([...Object.values(Scenario), ...Object.values(StandaloneScenario)]);

for (const season of mlaSeasons()) {
	const { db, en, pool, teams, results, decks } = season;
	const label = `season ${db.season}`;
	const poolCodes = new Set(pool.cards.map((c) => c.code));
	const matchById = new Map(db.matches.map((m) => [m.id, m]));
	const teamById = new Map(teams.map((t) => [t.id, t]));

	describe(label, () => {
		it('names kohaku scenarios', () => {
			for (const m of db.matches) expect(scenarioValues.has(m.scenario), `${m.id}: ${m.scenario}`).toBe(true);
		});

		it('has text for every stage, match and metric, and no text for ones that do not exist', () => {
			for (const s of db.stages) expect(en.stages[s.id], s.id).toBeDefined();
			expect(Object.keys(en.matches).sort()).toEqual(db.matches.map((m) => m.id).sort());
			for (const m of db.matches) {
				expect(Object.keys(en.matches[m.id].metrics).sort(), m.id).toEqual(m.metrics.map((x) => x.id).sort());
			}
			for (const c of db.classChallenges) {
				expect(en.classChallenges[c.class]).toBeTruthy();
				for (const o of c.overrides ?? []) {
					expect(en.classChallenges[o.id], o.id).toBeTruthy();
					for (const m of o.matches) expect(matchById.has(m), `${o.id} ${m}`).toBe(true);
				}
			}
			for (const c of db.cardChanges) expect(en.cardChanges[c.id], c.id).toBeTruthy();
		});

		it('knows every card code', () => {
			for (const c of pool.cards) expect(cards.has(c.code), c.code).toBe(true);
			for (const i of db.investigators) {
				expect(cards.get(i.code)?.type_code, i.code).toBe('investigator');
				for (const w of i.basicWeakness) expect(cards.get(w.code)?.subtype_code, w.code).toBe('basicweakness');
			}
		});

		it('pools every investigator and their signature cards', () => {
			for (const i of db.investigators) {
				expect(poolCodes.has(i.code), i.code).toBe(true);
				for (const sig of signatureCodes(i.code)) expect(poolCodes.has(sig), `${i.code} signature ${sig}`).toBe(true);
			}
		});

		it('gives each investigator one basic weakness in every match', () => {
			for (const i of db.investigators) {
				for (const m of db.matches) expect(mlaBasicWeakness(db.season, i.code, m.id), `${i.code} ${m.id}`).toBeDefined();
			}
		});

		it('has unique teams and players', () => {
			expect(new Set(teams.map((t) => t.id)).size).toBe(teams.length);
			const players = teams.flatMap((t) => t.players.map((p) => p.id));
			expect(new Set(players).size).toBe(players.length);
		});

		it('adds up every result', () => {
			for (const r of results) {
				const where = `${r.match} ${r.team}`;
				const match = matchById.get(r.match);
				expect(match, where).toBeDefined();
				const team = teamById.get(r.team);
				expect(team, where).toBeDefined();
				expect(Object.keys(r.points).sort(), where).toEqual(match!.metrics.map((m) => m.id).sort());
				for (const metric of match!.metrics) {
					const p = r.points[metric.id];
					const max = mlaMetricMaxPoints(metric, r.players.length);
					if (metric.pointsEach > 0) {
						expect(p, `${where} ${metric.id}`).toBeGreaterThanOrEqual(0);
						if (max !== undefined) expect(p, `${where} ${metric.id}`).toBeLessThanOrEqual(max);
					} else {
						expect(p, `${where} ${metric.id}`).toBeLessThanOrEqual(0);
					}
				}
				for (const p of r.players) {
					expect(team!.players.some((x) => x.id === p.player), `${where} ${p.player}`).toBe(true);
					if (p.investigator) expect(db.investigators.some((i) => i.code === p.investigator), `${where} ${p.investigator}`).toBe(true);
				}
				const sum = Object.values(r.points).reduce((a, b) => a + b, 0) + (r.penalties ?? []).reduce((a, b) => a + b.points, 0);
				if (!r.issue) expect(sum, where).toBe(r.total);
			}
		});

		it('ranks the round robin by its totals', () => {
			if (!db.standings) return;
			const totals = db.standings.roundRobin.map((team) =>
				results.filter((r) => r.team === team && matchById.get(r.match)?.stage === 'round_robin').reduce((a, r) => a + r.total, 0),
			);
			for (let i = 1; i < totals.length; i++) expect(totals[i - 1]).toBeGreaterThanOrEqual(totals[i]);
		});

		it('builds every deck from the pool and plays it in its match', () => {
			const tabooCards = taboosFor(db.taboo.arkhamdbCode);
			for (const d of decks) {
				const where = `${d.match} ${d.team} ${d.player}`;
				const result = results.find((r) => r.match === d.match && r.team === d.team);
				expect(result, where).toBeDefined();
				expect(result!.players.find((p) => p.player === d.player)?.investigator, where).toBe(d.investigator);
				const weakness = mlaBasicWeakness(db.season, d.investigator, d.match);
				for (const code of Object.keys(d.slots)) {
					expect(poolCodes.has(code) || code === weakness, `${where} ${code}`).toBe(true);
				}
				if (d.status !== 'checked') continue;
				const sigs = signatureCodes(d.investigator);
				const size = Object.entries(d.slots)
					.filter(([code]) => !sigs.includes(code) && !isWeakness(code) && !cards.get(code)?.permanent)
					.reduce((a, [, n]) => a + n, 0);
				const want = 30 + Object.keys(d.slots).reduce((a, code) => a + (DECK_SIZE_CHANGE[code] ?? 0), 0);
				expect(size, `${where} size`).toBe(want);
				expect(spentXp(d.slots, tabooCards), `${where} xp`).toBeLessThanOrEqual(matchById.get(d.match)!.xp);
			}
		});
	});
}

function signatureCodes(investigator: string): string[] {
	return (cards.get(investigator)?.deck_requirements ?? '')
		.split(',')
		.map((s) => s.trim())
		.filter((s) => s.startsWith('card:'))
		.map((s) => s.slice(5).split(':')[0]);
}

function isWeakness(code: string): boolean {
	const sub = cards.get(code)?.subtype_code;
	return sub === 'weakness' || sub === 'basicweakness';
}

function taboosFor(code: string): Map<string, { xp?: number; exceptional?: boolean }> {
	const t = taboos.find((x) => x.code === code);
	const list = t ? (typeof t.cards === 'string' ? JSON.parse(t.cards) : t.cards) : [];
	return new Map(list.map((c: { code: string }) => [c.code, c]));
}

/** XP under the taboo: Myriad pays once per title and level, Exceptional pays double. */
function spentXp(slots: Record<string, number>, taboo: Map<string, { xp?: number; exceptional?: boolean }>): number {
	let xp = 0;
	const myriad = new Set<string>();
	for (const [code, n] of Object.entries(slots)) {
		const c = cards.get(code)!;
		const base = (c.xp ?? 0) + (taboo.get(code)?.xp ?? 0);
		const factor = c.exceptional || taboo.get(code)?.exceptional ? 2 : 1;
		if (c.myriad) {
			const key = `${c.name}|${c.xp}`;
			if (myriad.has(key)) continue;
			myriad.add(key);
			xp += base * factor;
		} else {
			xp += base * n * factor;
		}
	}
	return xp;
}
