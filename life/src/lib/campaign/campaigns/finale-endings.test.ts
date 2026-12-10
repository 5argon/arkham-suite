import { describe, expect, it } from 'vitest';
import { getCampaignLog, type RecordedCampaignState } from '@5argon/arkham-campaign-data';
import { buildEndings, endingKinds } from '../outcomes/clear-status';
import type { CampaignRecord } from '../records/campaign-record';
import { familyScenarioMeta } from '../records/campaign-family';
import { noteKey } from '../records/log-keys';
import { buildBoa } from './boa';
import { buildCob } from './cob';
import type { FinaleEnding } from './define';
import { buildDwl } from './dwl';
import { buildFhv } from './fhv';
import { buildNotz } from './notz';
import { buildPtc } from './ptc';
import { buildTcu } from './tcu';
import { buildTdc } from './tdc';
import { buildTdea } from './tdea';
import { buildTdeb } from './tdeb';
import { buildTfa } from './tfa';
import { buildTic } from './tic';

/** One play that recorded `logs` (none: just enough for a builder to return its blob). */
function play(campaignCode: string, logs: string[] = []): CampaignRecord[] {
	const recorded: RecordedCampaignState = {
		difficulty: 'standard',
		recordedLogs: new Set(logs),
		crossedLogs: new Set(),
		recordedSectionItems: {}
	};
	return [{ campaignCode, recorded, manual: new Set() }];
}

type Endings = (records: CampaignRecord[]) => FinaleEnding[] | undefined;

/** Builder file → its finale scenario, that scenario's id in the campaign log when it differs, and
 *  the endings its blob carries. */
const FINALES: Record<
	string,
	{ family: string; scenario: string; logScenario?: string; endings: Endings }
> = {
	notz: {
		family: 'notz',
		scenario: 'the_devourer_below',
		endings: (r) => buildNotz(r)?.devourerBelow.endings
	},
	dwl: {
		family: 'dwl',
		scenario: 'lost_in_time_and_space',
		endings: (r) => buildDwl(r)?.finaleEndings
	},
	ptc: { family: 'ptc', scenario: 'dim_carcosa', endings: (r) => buildPtc(r)?.dimCarcosa.endings },
	tfa: {
		family: 'tfa',
		scenario: 'shattered_aeons',
		endings: (r) => buildTfa(r)?.shatteredAeons.endings
	},
	tcu: { family: 'tcu', scenario: 'before_the_black_throne', endings: (r) => buildTcu(r)?.endings },
	tdea: {
		family: 'tdea',
		scenario: 'where_gods_dwell',
		logScenario: 'where_the_gods_dwell',
		endings: (r) => buildTdea(r)?.whereTheGodsDwell.endings
	},
	tdeb: {
		family: 'tdeb',
		scenario: 'weaver_of_the_cosmos',
		endings: (r) => buildTdeb(r)?.weaver.endings
	},
	tic: {
		family: 'tic',
		scenario: 'into_the_maelstrom',
		endings: (r) => buildTic(r)?.finale.endings
	},
	fhv: { family: 'fhv', scenario: 'fate_of_the_vale', endings: (r) => buildFhv(r)?.fateEndings },
	tdc: {
		family: 'tdc',
		scenario: 'the_doom_of_arkham_part_2',
		logScenario: 'the_doom_of_arkham',
		endings: (r) => buildTdc(r)?.doomEndings
	},
	boa: { family: 'boa', scenario: 'queen_of_ash', endings: (r) => buildBoa(r)?.queenOfAsh.endings },
	cob: {
		family: 'cob',
		scenario: 'blood_money',
		logScenario: '05_blood_money',
		endings: (r) => buildCob(r)?.endings
	}
};

const sources = import.meta.glob<string>('./*.ts', {
	query: '?raw',
	import: 'default',
	eager: true
});

/** The finale's own tagged endings: the ending notes the campaign log places in it. */
function finaleEndingKeys(family: string, scenario: string): string[] {
	const log = getCampaignLog(family)!;
	const kinds = endingKinds(log);
	return log.db.entries
		.filter((e) => e.scenario === scenario)
		.map((e) => `${e.section}.${e.id}`)
		.filter((k) => kinds.has(k));
}

/** What the finale widget and the endings list each count one play under. */
function countedUnder(family: string, endings: Endings, logs: string[]) {
	const recs = play(family, logs);
	return {
		finale: (endings(recs) ?? []).filter((e) => e.tally.total).map((e) => e.kind),
		listed: (buildEndings(recs).find((f) => f.family === family)?.endings ?? [])
			.filter((e) => e.tally.total)
			.map((e) => ({ key: e.key, kind: e.kind }))
	};
}

describe('finale endings', () => {
	it('covers every builder that carries finale endings', () => {
		const carrying = Object.entries(sources)
			.filter(([path, text]) => !path.endsWith('.test.ts') && text.includes('FinaleEnding[]'))
			.map(([path]) => path.slice(2, -3))
			.filter((name) => name !== 'define');
		expect(carrying.sort()).toEqual(Object.keys(FINALES).sort());
	});

	it.each(Object.entries(FINALES))(
		'%s names only resolutions its finale has',
		(_file, { family, scenario, endings: of }) => {
			// A combined Return-to version's extra resolutions count as the finale's.
			const known =
				familyScenarioMeta(family, true).find((m) => m.id === scenario)?.resolutions ?? [];
			const endings = of(play(family));
			expect(known.length).toBeGreaterThan(0);
			expect(endings?.length).toBeGreaterThan(0);
			for (const e of endings ?? [])
				expect(known, `${family} ${e.id}`).toEqual(expect.arrayContaining(e.resolutions));
		}
	);

	it.each(Object.entries(FINALES))(
		'%s counts each of its endings once, as the results and endings lists do',
		(_file, { family, scenario, logScenario, endings }) => {
			const keys = finaleEndingKeys(family, logScenario ?? scenario);
			expect(keys.length).toBeGreaterThan(0);
			for (const key of keys) {
				const { finale, listed } = countedUnder(family, endings, [key]);
				expect(listed, key).toEqual([{ key, kind: endingKinds(getCampaignLog(family)!).get(key) }]);
				expect(finale, key).toEqual([listed[0].kind]);
			}
		}
	);

	// The finale paths that record two tagged endings, from the ArkhamCards guide.
	it.each([
		[
			'tdea',
			['dreamers_banished_nyarlathotep', 'dreamers_awoke'],
			'dreamers_banished_nyarlathotep'
		],
		[
			'tdea',
			['dreamers_banished_nyarlathotep', 'dreamers_stayed_in_dreamlands_forever'],
			'dreamers_stayed_in_dreamlands_forever'
		],
		[
			'tdea',
			['dreamers_escaped_nyarlathoteps_grasp', 'dreamers_traveled_beneath_the_monastery'],
			'dreamers_traveled_beneath_the_monastery'
		],
		['tdeb', ['bridge_was_destroyed', 'never_escaped'], 'never_escaped'],
		['tcu', ['azathoth_slumbers', 'signed_the_black_book'], 'signed_the_black_book'],
		[
			'tcu',
			['azathoth_slumbers', 'lead_investigator_joins_pipers'],
			'lead_investigator_joins_pipers'
		],
		[
			'tic',
			['plot_of_the_deep_ones_was_thwarted', 'agent_harpers_mission_is_complete'],
			'agent_harpers_mission_is_complete'
		],
		[
			'tic',
			['plot_of_the_deep_ones_was_thwarted', 'riches_of_the_deep_are_lost_forever'],
			'riches_of_the_deep_are_lost_forever'
		]
	])('%s %j ends on %s', (family, notes, expected) => {
		const { finale, listed } = countedUnder(family, FINALES[family].endings, notes.map(noteKey));
		expect(listed.map((e) => e.key)).toEqual([noteKey(expected)]);
		expect(finale).toEqual([listed[0].kind]);
	});
});
