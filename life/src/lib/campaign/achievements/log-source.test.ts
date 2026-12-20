import { describe, expect, it } from 'vitest';
import { achievementLogSource, getCampaignLog } from '@5argon/arkham-campaign-data';

const def = (code: string, id: string) =>
	getCampaignLog(code)!.db.achievements.find((a) => a.id === id)!;

describe('where an achievement check reads the log', () => {
	it('names the Earned Story Assets/Weaknesses box for a story card rule', () => {
		expect(achievementLogSource(def('cob', 'filing_paperwork'))).toBe('storyBox');
	});
	it('names the notes for a log entry rule', () => {
		expect(achievementLogSource(def('dwl', 'first_rule_of_arkham'))).toBe('notes');
	});
	it("reads a manual achievement's proof: a log entry, or nothing in the log", () => {
		expect(achievementLogSource(def('tfa', 'hes_got_a_point'))).toBe('notes');
		expect(achievementLogSource(def('dwl', 'eureka'))).toBe('none');
		expect(achievementLogSource(def('tdc', 'season_two'))).toBe('none');
	});
});
