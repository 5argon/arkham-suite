import { error } from '@sveltejs/kit';

import * as m from '$lib/paraglide/messages.js';
import {
	mlaInvestigatorViews,
	mlaSeasonEntries,
	mlaSeasonFromParam,
	mlaSeasonHref
} from '$lib/server/mla';
import { playerCardDetailsOf } from '$lib/server/player-card-details';

import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = mlaSeasonEntries;

export const load: PageServerLoad = ({ params }) => {
	const season = mlaSeasonFromParam(params.season);
	if (!season) error(404, 'Season not found');
	const title = m.mla_investigators_title({ number: season.db.season });
	const investigators = mlaInvestigatorViews(season);
	const codes = new Set([
		...season.pool.cards.map((card) => card.code),
		...investigators.flatMap((investigator) => investigator.weaknesses.map((rule) => rule.code))
	]);
	return {
		backName: title,
		backParent: { href: mlaSeasonHref(season.db.season), name: season.en.name },
		title,
		investigators,
		pool: season.pool.cards,
		cardDetails: playerCardDetailsOf(codes),
		links: {
			cardPoolSheet: season.db.links.cardPoolSheet,
			arkhamSealed: season.db.links.arkhamSealed,
			rules: season.db.links.rules
		}
	};
};
