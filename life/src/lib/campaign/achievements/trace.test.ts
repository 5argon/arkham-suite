import { describe, expect, it } from 'vitest';
import { getCampaignLog, traceAchievement } from '@5argon/arkham-campaign-data';

const defOf = (code: string, id: string) =>
	getCampaignLog(code)!.db.achievements.find((a) => a.id === id)!;

describe('an achievement rule drawn as a tree', () => {
	it('keeps the groups and marks what one play met, with what it recorded', () => {
		const log = getCampaignLog('cob')!;
		const trace = traceAchievement(defOf('cob', 'and_all_i_got'), log, {
			state: { scenarioResolutions: { blood_money: 'R1' }, storyCards: new Set(['13118']) }
		});
		const any = trace.earnedWhen!;
		expect(any.kind).toBe('any');
		expect(any.result).toBe('met');
		const [extra, box] = any.children!;
		// No Extra answer recorded: the line is unknown, not failed.
		expect(extra).toMatchObject({ kind: 'leaf', result: 'unknown' });
		expect(box).toMatchObject({ kind: 'all', result: 'met' });
		expect(box.children![0]).toMatchObject({ result: 'met', recorded: 'Resolution 1' });
		expect(box.children![1].text).toContain('13118');
	});

	it('names cards, and shows a tree without results when no play is given', () => {
		const log = getCampaignLog('cob')!;
		const trace = traceAchievement(defOf('cob', 'filing_paperwork'), log, {
			cardName: (code) => ({ '13066': 'Sanguine Song', '13067': 'Forged Permit' })[code] ?? code
		});
		expect(trace.earnedWhen).toEqual({
			kind: 'leaf',
			text: 'Earned Story Assets/Weaknesses holds Sanguine Song or Forged Permit'
		});
	});

	it("gives a hand-ticked one's proof and its list items their own trees", () => {
		const dontTrustHer = traceAchievement(defOf('notz', 'dont_trust_her'), getCampaignLog('notz')!);
		expect(dontTrustHer.earnedWhen).toBeUndefined();
		expect(dontTrustHer.impliedWhen?.kind).toBe('all');
		expect(dontTrustHer.impliedWhen?.children?.[1]).toMatchObject({ kind: 'count', max: 0 });

		const gang = traceAchievement(defOf('dwl', 'gangs_all_here'), getCampaignLog('dwl')!);
		expect(gang.items?.length).toBeGreaterThan(0);
		expect(gang.items!.every((i) => i.label && i.node)).toBe(true);
	});

	it('names an investigator once, however many cards they have', () => {
		const trace = traceAchievement(
			defOf('cob', 'its_part_of_my_backstory'),
			getCampaignLog('cob')!,
			{ cardName: (code) => (code === '60551' ? 'Miguel de la Cruz' : 'Daniela Reyes') }
		);
		expect(trace.items!.map((i) => i.node.children![0].text)).toEqual([
			"Daniela Reyes was one of the investigators, and wasn't killed or driven insane",
			"Miguel de la Cruz was one of the investigators, and wasn't killed or driven insane"
		]);
	});
});
