/**
 * The earlier campaigns a play's investigators come from, for achievements about a party drawn from
 * across the line (The Drowned City's Season Two).
 */
import { chapterOneCampaigns, convert, type Campaign, type CardCode } from '@5argon/arkham-kohaku';
import type { AchievementInference, CampaignLog } from '@5argon/arkham-campaign-data';
import { cardByCode } from '$lib/card-data';
import { canonInvestigator } from '$lib/campaign/decks/card-identity';

/** Whether any of the log's achievement rules asks where the investigators come from. */
function asksInvestigatorCampaigns(log: CampaignLog): boolean {
	const asks = (rule: AchievementInference | undefined): boolean =>
		!!rule &&
		(rule.type === 'investigatorCampaigns' ||
			((rule.type === 'allOf' || rule.type === 'anyOf' || rule.type === 'countOf') &&
				rule.of.some(asks)));
	return log.db.achievements.some((a) => asks(a.infer) || asks(a.impliedBy));
}

/** The campaign each investigator's box belongs to, among those released before the play's own,
 *  each once. A reprint or parallel counts as its original; one from a starter deck, novella or
 *  promo comes from no campaign. Undefined when the log asks for none. */
export function investigatorCampaignsOf(
	log: CampaignLog,
	investigators: readonly CardCode[]
): Set<Campaign> | undefined {
	if (!asksInvestigatorCampaigns(log)) return undefined;
	const own = chapterOneCampaigns.indexOf(log.db.code as Campaign);
	const out = new Set<Campaign>();
	for (const code of investigators) {
		const card = cardByCode(canonInvestigator(code));
		if (!card) continue;
		let campaign: Campaign;
		try {
			campaign = convert.productToCampaign(card.product);
		} catch {
			continue;
		}
		const at = chapterOneCampaigns.indexOf(campaign);
		if (at >= 0 && (own < 0 || at < own)) out.add(campaign);
	}
	return out;
}
