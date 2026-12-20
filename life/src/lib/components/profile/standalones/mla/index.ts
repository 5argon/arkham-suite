/** Renderers for every Major League Arkham season page's widgets. */
import { mlaSeason } from '@5argon/arkham-mla';
import {
	MAJOR_LEAGUE_ARKHAM_MODULES,
	mlaOverviewWidgetId,
	mlaRoundWidgetId
} from '$lib/campaign/profile/widgets/major-league-arkham';
import type { ProfilePayload } from '$lib/profile/profile-types';
import { widget, type WidgetRenderer } from '../../_framework/widget-renderer';
import MlaRoundWidget from './MlaRoundWidget.svelte';
import MlaSeasonOverview from './MlaSeasonOverview.svelte';

const seasonOf = (payload: ProfilePayload, season: number) =>
	payload.majorLeagueArkham.find((s) => s.season === season) ?? null;

export default Object.fromEntries(
	MAJOR_LEAGUE_ARKHAM_MODULES.flatMap(({ season }): [string, WidgetRenderer][] => [
		[
			mlaOverviewWidgetId(season),
			widget(MlaSeasonOverview, (c) => ({
				season,
				data: seasonOf(c.payload, season),
				teams: c.payload.settings.showMajorLeagueArkhamTeams
			}))
		],
		...(mlaSeason(season)?.db.matches ?? []).map((match): [string, WidgetRenderer] => [
			mlaRoundWidgetId(season, match.id),
			widget(MlaRoundWidget, (c) => ({
				season,
				match: match.id,
				round: seasonOf(c.payload, season)?.rounds.find((r) => r.match === match.id) ?? null,
				teams: c.payload.settings.showMajorLeagueArkhamTeams,
				subjectName: c.payload.subject.name
			}))
		])
	])
) as Record<string, WidgetRenderer>;
