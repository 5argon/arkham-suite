import type { CampaignTfa, TfaReplays } from '$lib/campaign/campaigns/tfa';
import type { Stat, StatGroup } from '$lib/components/profile/_primitives';
import * as m from '$lib/paraglide/messages.js';
import type { HeaderCard } from '../ScenarioInfo.svelte';

/** Story cards shown beside the TFA passports. */
export const TFA_CARD = {
	ichtaca: { code: '04147', objectTop: true },
	alejandro: { code: '04051', objectTop: true },
	harbinger: { code: '04062', tone: 'danger', objectTop: true }
} satisfies Record<string, HeaderCard>;

export const TFA_POISONED_CODE = '04102';

/** Poisoned gained in one scenario, or over both parts of `heart_of_the_elders` (an Extra input). */
export function poisonedStat(tfa: CampaignTfa | null, scenario: string): Stat {
	return {
		value:
			scenario === 'heart_of_the_elders'
				? tfa?.poison.heartOfTheElders
				: (tfa?.poison.byScenario[scenario] ?? 0),
		label: m.campaign_tfa_poisoned_gained()
	};
}

export const depthsAgendaLabel = (agenda: number) =>
	agenda === 0
		? m.campaign_tfa_vengeance_agenda_special()
		: m.campaign_tfa_vengeance_agenda({ n: agenda });

/** Plays per Depths of Yoth starting agenda. */
export const depthsAgendaStats = (tfa: CampaignTfa | null): Stat[] =>
	(tfa?.vengeance.depthsAgenda ?? []).map((a) => ({
		tally: a.plays,
		label: depthsAgendaLabel(a.agenda)
	}));

/** A scenario's replays (Extra): every replay, the campaigns that replayed it, the most in one. */
export const replayGroup = (r: TfaReplays | undefined): StatGroup => ({
	nonLog: true,
	stats: [
		{ value: r?.total, label: m.campaign_tfa_replays_total() },
		{ tally: r?.replayed, label: m.campaign_tfa_replays_campaigns() },
		{ value: r?.most, label: m.campaign_tfa_replays_most() }
	]
});
