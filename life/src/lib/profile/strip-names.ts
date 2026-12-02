/** Taking out the names the player gave their campaigns and decks. */
import type { ProfilePayload } from './profile-types';

/** What each option takes out. A widget shows a campaign without a title by its campaign's name, and
 *  a deck without a name by its investigator. */
export function stripNames(
	payload: ProfilePayload,
	{ stripCampaignNames, stripDeckNames }: { stripCampaignNames?: boolean; stripDeckNames?: boolean }
): ProfilePayload {
	let out = payload;
	if (stripCampaignNames)
		out = {
			...out,
			campaigns: out.campaigns.map((c) => ({ ...c, title: null })),
			calendar: out.calendar.map((e) => ({ ...e, title: null })),
			usedOnce: Object.fromEntries(
				Object.entries(out.usedOnce).map(([code, u]) => [code, { ...u, campaignTitle: null }])
			),
			deckHistory: out.deckHistory.map((d) => ({
				...d,
				campaign: d.campaign && { ...d.campaign, title: null }
			}))
		};
	if (stripDeckNames)
		out = { ...out, deckHistory: out.deckHistory.map((d) => ({ ...d, name: null })) };
	return out;
}
