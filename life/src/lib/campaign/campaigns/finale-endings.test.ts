import { describe, expect, it } from 'vitest';
import type { RecordedCampaignState } from '@5argon/arkham-campaign-data';
import type { CampaignRecord } from '../records/campaign-record';
import { scenarioMeta } from '../utils/scenario-meta';
import { buildBoa } from './boa';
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

/** One play that recorded nothing, enough for a builder to return its blob. */
function bare(campaignCode: string): CampaignRecord[] {
	const recorded: RecordedCampaignState = {
		difficulty: 'standard',
		recordedLogs: new Set(),
		crossedLogs: new Set(),
		recordedSectionItems: {}
	};
	return [{ campaignCode, recorded, manual: new Set() }];
}

/** Builder file → its finale scenario and the endings its blob carries. */
const FINALES: Record<string, { family: string; scenario: string; endings?: FinaleEnding[] }> = {
	notz: {
		family: 'notz',
		scenario: 'the_devourer_below',
		endings: buildNotz(bare('notz'))?.devourerBelow.endings
	},
	dwl: {
		family: 'dwl',
		scenario: 'lost_in_time_and_space',
		endings: buildDwl(bare('dwl'))?.finaleEndings
	},
	ptc: {
		family: 'ptc',
		scenario: 'dim_carcosa',
		endings: buildPtc(bare('ptc'))?.dimCarcosa.endings
	},
	tfa: {
		family: 'tfa',
		scenario: 'shattered_aeons',
		endings: buildTfa(bare('tfa'))?.shatteredAeons.endings
	},
	tcu: {
		family: 'tcu',
		scenario: 'before_the_black_throne',
		endings: buildTcu(bare('tcu'))?.endings
	},
	tdea: {
		family: 'tdea',
		scenario: 'where_gods_dwell',
		endings: buildTdea(bare('tdea'))?.whereTheGodsDwell.endings
	},
	tdeb: {
		family: 'tdeb',
		scenario: 'weaver_of_the_cosmos',
		endings: buildTdeb(bare('tdeb'))?.weaver.endings
	},
	tic: {
		family: 'tic',
		scenario: 'into_the_maelstrom',
		endings: buildTic(bare('tic'))?.finale.endings
	},
	fhv: { family: 'fhv', scenario: 'fate_of_the_vale', endings: buildFhv(bare('fhv'))?.fateEndings },
	tdc: {
		family: 'tdc',
		scenario: 'the_doom_of_arkham_part_2',
		endings: buildTdc(bare('tdc'))?.doomEndings
	},
	boa: {
		family: 'boa',
		scenario: 'queen_of_ash',
		endings: buildBoa(bare('boa'))?.queenOfAsh.endings
	}
};

const sources = import.meta.glob<string>('./*.ts', {
	query: '?raw',
	import: 'default',
	eager: true
});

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
		(_file, { family, scenario, endings }) => {
			const known = scenarioMeta(family, scenario)?.resolutions ?? [];
			expect(known.length).toBeGreaterThan(0);
			expect(endings?.length).toBeGreaterThan(0);
			for (const e of endings ?? [])
				expect(known, `${family} ${e.id}`).toEqual(expect.arrayContaining(e.resolutions));
		}
	);
});
