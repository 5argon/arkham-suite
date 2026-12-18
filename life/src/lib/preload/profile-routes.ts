import type { RouteId } from '$app/types';

const PROFILE = '/p/[scope=profileScope]/[handle]';

/** Every page about profiles but the layout editor's, the likeliest to be opened next first. One
 *  route's code serves every campaign, standalone, investigator or card. */
export const PROFILE_ROUTES: readonly RouteId[] = [
	PROFILE,
	`${PROFILE}/campaigns`,
	`${PROFILE}/campaigns/[campaign=campaignSlug]`,
	`${PROFILE}/investigators`,
	`${PROFILE}/investigators/[investigator=investigatorSlug]`,
	`${PROFILE}/investigators/[class=playerClass]`,
	`${PROFILE}/investigators/[stat=investigatorStat]`,
	`${PROFILE}/cards`,
	`${PROFILE}/cards/[section=cardSection]`,
	`${PROFILE}/cards/[card=cardCode]`,
	`${PROFILE}/standalones`,
	`${PROFILE}/standalones/[scenario=standaloneScenario]`,
	'/p',
	'/p/view',
	'/p/compile'
];

/** Whether the page shows only campaign data, which a player-cards-only build doesn't have. */
export const isCampaignRoute = (id: RouteId): boolean =>
	id.startsWith(`${PROFILE}/campaigns`) || id.startsWith(`${PROFILE}/standalones`);
