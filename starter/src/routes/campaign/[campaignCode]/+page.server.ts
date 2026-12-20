import { u as stringUtils } from '@5argon/arkham-string';
import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { achievementsFor, getCampaignLog, traceAchievement } from '@5argon/arkham-campaign-data';
import { Campaign as KohakuCampaign, returnToCampaignOriginal } from '@5argon/arkham-kohaku';
import { getAllCards } from '$lib/card-data';
import { loadCampaign } from '$lib/campaign/load-campaign';
import type { CampaignLogs } from '$lib/core/campaign';
import { campaignReviews } from '$lib/server/reviews';

function logsOf(campaign: KohakuCampaign): CampaignLogs {
	const log = getCampaignLog(campaign);
	const original = returnToCampaignOriginal[campaign];
	const cardNames: Record<string, string> = {};
	const cardName = (code: string) =>
		(cardNames[code] ??= getAllCards().find((card) => card.code === code)?.name ?? code);
	// Asking for an achievement's rules asks for the names of the cards in them.
	if (log) for (const { def } of achievementsFor(log)) traceAchievement(def, log, { cardName });
	return { log, originalLog: original && getCampaignLog(original), cardNames };
}

export const load: PageServerLoad = async ({ params }) => {
	const campaignCode = params.campaignCode;

	const urlToKohakuCampaign: Record<string, KohakuCampaign> = {
		notz: KohakuCampaign.NightOfTheZealot,
		dwl: KohakuCampaign.TheDunwichLegacy,
		ptc: KohakuCampaign.ThePathToCarcosa,
		tfa: KohakuCampaign.TheForgottenAge,
		tcu: KohakuCampaign.TheCircleUndone,
		tdea: KohakuCampaign.TheDreamQuest,
		tdeb: KohakuCampaign.TheWebOfDreams,
		tic: KohakuCampaign.TheInnsmouthConspiracy,
		eote: KohakuCampaign.EdgeOfTheEarth,
		tsk: KohakuCampaign.TheScarletKeys,
		fhv: KohakuCampaign.TheFeastOfHemlockVale,
		tdc: KohakuCampaign.TheDrownedCity,
		rtnotz: KohakuCampaign.ReturnToNightOfTheZealot,
		rtdwl: KohakuCampaign.ReturnToTheDunwichLegacy,
		rtptc: KohakuCampaign.ReturnToThePathToCarcosa,
		rttfa: KohakuCampaign.ReturnToTheForgottenAge,
		rttcu: KohakuCampaign.ReturnToTheCircleUndone,
		boa: KohakuCampaign.BrethrenOfAsh,
		cob: KohakuCampaign.ChildrenOfBlood
	};

	const kohakuCampaign = urlToKohakuCampaign[campaignCode];
	if (!kohakuCampaign) {
		throw error(404, 'KohakuCampaign not found');
	}

	const campaignData = await loadCampaign(kohakuCampaign);
	if (!campaignData) {
		throw error(501, 'Campaign data not yet implemented');
	}

	return {
		kohakuCampaign: kohakuCampaign,
		backName: stringUtils.campaignName(kohakuCampaign),
		campaignData: campaignData,
		logs: logsOf(kohakuCampaign),
		reviews: campaignReviews(kohakuCampaign)
	};
};
