import { describe, expect, it } from 'vitest';
import { achievementsFor, getCampaignLog } from '@5argon/arkham-campaign-data';
import { winAsTrace, wonAs } from './win-as';

describe('achievements for winning as one investigator', () => {
	const log = getCampaignLog('fhv')!;
	const def = (id: string) => achievementsFor(log).find((a) => a.def.id === id)!.def;
	const scream = def('captivating_scream');
	const PATRICE = '06005';
	const trace = (won: boolean | undefined, investigators: string[]) => {
		const node = winAsTrace(scream, log, { won }, investigators)!.earnedWhen!;
		return [node.result, ...node.children!.map((c) => c.result)];
	};

	it('needs a won campaign with that investigator', () => {
		expect(wonAs(scream, log, { won: true }, [PATRICE, '01001'])).toBe(true);
		expect(wonAs(scream, log, { won: true }, ['01001'])).toBe(false);
		expect(wonAs(scream, log, { won: false }, [PATRICE])).toBe(false);
		expect(wonAs(scream, log, { won: true }, undefined)).toBe(false);
	});

	it('marks both conditions for the play', () => {
		expect(trace(true, [PATRICE])).toEqual(['met', 'met', 'met']);
		expect(trace(true, ['01001'])).toEqual(['unmet', 'met', 'unmet']);
		expect(trace(undefined, [PATRICE])).toEqual(['unknown', 'unknown', 'met']);
		expect(trace(true, [])).toEqual(['unknown', 'met', 'unknown']);
	});

	it('names the investigator', () => {
		const node = winAsTrace(scream, log, {}, [])!.earnedWhen!;
		expect(node.children![1].text).toContain('Patrice Hathaway');
	});

	it('leaves the other achievements to their own rules', () => {
		expect(winAsTrace(def('unshattered'), log, { won: true }, [PATRICE])).toBeUndefined();
		expect(wonAs(def('unshattered'), log, { won: true }, [PATRICE])).toBe(false);
	});
});
