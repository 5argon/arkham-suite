import type { LocalLog } from '$lib/campaign/records/recorded-state';

/** The campaign's log as the Earned Story Assets/Weaknesses boxes of its decks read and save it. */
export interface StoryLog {
	/** The record's kohaku campaign code, for the story cards its boxes offer. */
	campaignCode: string;
	logs: LocalLog[];
	onChange: (next: LocalLog[]) => void;
}
