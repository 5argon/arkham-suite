/** Each finished Major League Arkham season's page: an overview, then one widget per round. */
import { mlaSeason } from '@5argon/arkham-mla';
import * as m from '$lib/paraglide/messages.js';
import { mlaFinishedSeasons, mlaRound } from '$lib/campaign/mla/mla-rounds';
import {
	full,
	majorLeagueArkhamWidgets,
	split,
	type MajorLeagueArkhamWidgetModule
} from '../widget-def';
import type { ProfileRow } from '../profile-settings';
import { CAMPAIGN_MODULES } from './campaign-modules';

/** The Guardians of the Abyss scenarios have no campaign page to take their tab art from. */
const STANDALONE_ART: Record<string, string> = {
	the_eternal_slumber: '/image/widget/standalone/side/the-eternal-slumber.webp',
	the_nights_usurper: '/image/widget/standalone/side/the-nights-usurper.webp'
};

/** A round's tab art: its scenario's on its campaign page, or the standalone scenario's own. */
function roundArt(scenario: string | undefined): string | undefined {
	if (!scenario) return undefined;
	return (
		CAMPAIGN_MODULES.flatMap((c) => c.widgets).find((w) => w.scenario === scenario && w.image)
			?.image ?? STANDALONE_ART[scenario]
	);
}

/** `mlaS1Overview`. */
export function mlaOverviewWidgetId(season: number): string {
	return `mlaS${season}Overview`;
}

/** `mlaS1Rr1`, `mlaS1Finals2`. */
export function mlaRoundWidgetId(season: number, match: string): string {
	const camel = match
		.split(/[-_]/)
		.map((part) => part.charAt(0).toUpperCase() + part.slice(1))
		.join('');
	return `mlaS${season}${camel}`;
}

/** The anchor of a round's widget: its name in words, `round-robin-match-1`. */
function roundSlug(name: string): string {
	return name
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
}

function seasonModule(season: number): MajorLeagueArkhamWidgetModule {
	const matches = mlaSeason(season)?.db.matches ?? [];
	const rounds = matches.map((match) => ({ match: match.id, round: mlaRound(season, match.id) }));
	const roundIds = rounds.map((r) => mlaRoundWidgetId(season, r.match));
	return majorLeagueArkhamWidgets(
		season,
		[
			{
				id: mlaOverviewWidgetId(season),
				slug: 'season-overview',
				label: m.standalones_mla_overview,
				fullWidth: true
			},
			...rounds.map(({ match, round }) => ({
				id: mlaRoundWidgetId(season, match),
				slug: roundSlug(round?.name ?? match),
				label: () =>
					round
						? m.standalones_mla_round_title({ round: round.name, scenario: round.scenarioName })
						: match,
				scenario: round?.scenario,
				image: roundArt(round?.scenario)
			}))
		],
		(): ProfileRow[] => {
			const rows: ProfileRow[] = [full(mlaOverviewWidgetId(season))];
			for (let i = 0; i < roundIds.length; i += 2) {
				const right = roundIds[i + 1];
				rows.push(right ? split(roundIds[i], right) : full(roundIds[i]));
			}
			return rows;
		}
	);
}

export const MAJOR_LEAGUE_ARKHAM_MODULES: MajorLeagueArkhamWidgetModule[] =
	mlaFinishedSeasons().map((s) => seasonModule(s.db.season));

/** A season page's rows; none for a season that isn't offered. */
export function majorLeagueArkhamLayout(season: number): ProfileRow[] {
	return MAJOR_LEAGUE_ARKHAM_MODULES.find((x) => x.season === season)?.layout() ?? [];
}
