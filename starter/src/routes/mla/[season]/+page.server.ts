import { error } from '@sveltejs/kit';

import { mlaSeasonEntries, mlaSeasonFromParam, mlaStageViews } from '$lib/server/mla';

import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = mlaSeasonEntries;

export const load: PageServerLoad = ({ params }) => {
	const season = mlaSeasonFromParam(params.season);
	if (!season) error(404, 'Season not found');
	const { db, en } = season;
	return {
		backName: en.name,
		season: { number: db.season, name: en.name, summary: en.summary, start: db.start, end: db.end },
		rules: [...en.rules, ...db.cardChanges.map((change) => en.cardChanges[change.id])],
		classChallengeNote: en.classChallenges.once,
		investigators: db.investigators.map((investigator) => investigator.code),
		stages: mlaStageViews(season),
		links: { rules: db.links.rules, playlist: db.links.playlist }
	};
};
