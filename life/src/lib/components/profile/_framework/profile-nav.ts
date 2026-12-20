import { playerCardsOnly } from '$lib/features';
import { CardClass, type ArkhamInlineIcon } from '@5argon/arkham-kohaku';
import { investigatorName } from '$lib/campaign/decks/card-identity';
import { cardLabel } from '$lib/campaign/decks/card-views';
import { CARD_SUBPAGES, type CardSubpage } from '$lib/campaign/profile/profile-card-subpages';
import {
	classDisplayName,
	resolveCardSlug,
	resolveInvestigatorSlug,
	resolveStatSlug,
	slugForFamily,
	statDisplayName
} from '$lib/campaign/profile/profile-slugs';
import {
	INVESTIGATOR_STAT_SLUGS,
	type InvestigatorStatSlug
} from '$lib/campaign/profile/investigator-stat-slugs';
import {
	ALL_CAMPAIGN_GROUPS,
	shows,
	type CampaignGroup,
	type Needs
} from '$lib/campaign/profile/profile-settings';
import { campaignGroupOf } from '$lib/campaign/utils/campaign-group';
import { resolveCardSubpageSlug } from '$lib/campaign/profile/profile-card-subpages';
import { campaignName } from '$lib/database/record-names';
import { scenarioName } from '$lib/campaign/records/campaign-log-source';
import type { StandaloneArchiveStat } from '$lib/campaign/outcomes/standalone-archives';
import { scenarioFromSlug, scenarioSlug } from '$lib/campaign/standalones/define';
import { STANDALONE_GROUPS } from '$lib/campaign/standalones/standalone-product';
import { standaloneTiles, type StandaloneTile } from '$lib/campaign/outcomes/standalone-overview';
import { trackedProductList } from '$lib/campaign/utils/ownership';
import { mlaSeason } from '@5argon/arkham-mla';
import { mlaSeasonFromSlug, mlaSeasonShort, mlaSeasonSlug } from '$lib/campaign/mla/mla-rounds';
import { STANDALONE_GROUP_LABEL } from '../standalones/standalone-faces';
import * as m from '$lib/paraglide/messages.js';
import type { ProfilePayload } from '$lib/profile/profile-types';
import { classTone } from '../_primitives/class-tone';

/** A by-stat page with its skill's icon; undefined for the one without a skill. */
const statIcon = (stat: InvestigatorStatSlug): LabelIcon | undefined =>
	stat === 'other'
		? undefined
		: { icon: `[${stat}]` as ArkhamInlineIcon, text: m.investigators_stat_dominant_short() };

/** What a slug of the Investigators pages names: an investigator, a stat or a class. */
function investigatorsLabel(slug: string): string {
	const card = resolveInvestigatorSlug(slug);
	if (card) return investigatorName(card.code);
	const stat = resolveStatSlug(slug);
	return stat ? statDisplayName(stat) : classDisplayName(slug);
}

export interface Crumb {
	label: string;
	href: string;
	/** Drawn with a shorter text in place of the label. */
	icon?: LabelIcon;
	/** An investigator's card code, drawn as its card strip before the label. */
	card?: string;
}

/** A label with an icon for its first word: "[willpower] 4+". */
export interface LabelIcon {
	icon: ArkhamInlineIcon;
	text: string;
}

export interface NavLink {
	label: string;
	href: string;
	/** Text colour classes, e.g. a card class's tone. */
	tone?: string;
	/** Drawn as the campaign's square instead of a text button; the label shows on hover. */
	campaignCode?: string;
	/** Drawn as the standalone scenario's square, the same way. */
	standalone?: { catalogue: string; scenario: string };
	/** Drawn as a Major League Arkham season's square, the same way. */
	mlaSeason?: number;
	/** Drawn with a shorter text in place of the label. */
	icon?: LabelIcon;
	/** Not in this build yet: drawn greyed out as a teaser, leading nowhere. */
	comingSoon?: boolean;
}

export interface NavGroup {
	title?: string;
	links: NavLink[];
	/** Drawn as larger buttons, for the profile's sections. */
	large?: boolean;
	/** In place of links, too many to list: a button that opens the page's chooser. */
	choose?: {
		/** The button's. */
		label: string;
		/** The chooser's. */
		title: string;
		/** The page is one of those to choose from. */
		current: boolean;
		/** The current page's investigator, drawn as its card strip before the label. */
		card?: string;
	};
}

/** The pages between the profile's home and the current page, the current page last. */
export function profileCrumbs(pathname: string, base: string, payload: ProfilePayload): Crumb[] {
	const tail = pathname.slice(base.length).split('/').filter(Boolean);
	const [section, slug] = tail;
	const out: Crumb[] = [];
	if (section === 'campaigns') {
		out.push({ label: m.framework_page_crumb_campaigns(), href: `${base}/campaigns` });
		if (slug) out.push({ label: campaignName(slug), href: `${base}/campaigns/${slug}` });
	} else if (section === 'cards') {
		out.push({ label: m.framework_page_crumb_player_cards(), href: `${base}/cards` });
		if (slug) {
			const card = resolveCardSlug(slug);
			out.push({
				label: card
					? cardLabel(card)
					: (resolveCardSubpageSlug(slug)?.name() ?? classDisplayName(slug)),
				card: card?.code,
				href: `${base}/cards/${slug}`
			});
		}
	} else if (section === 'investigators') {
		out.push({ label: m.framework_page_crumb_investigators(), href: `${base}/investigators` });
		if (slug) {
			const stat = resolveStatSlug(slug);
			out.push({
				label: investigatorsLabel(slug),
				icon: stat ? statIcon(stat) : undefined,
				card: resolveInvestigatorSlug(slug)?.code,
				href: `${base}/investigators/${slug}`
			});
		}
	} else if (section === 'standalones') {
		out.push({ label: m.framework_page_crumb_standalones(), href: `${base}/standalones` });
		// standalones / mla / season
		const segment = tail[1];
		if (segment === 'mla') {
			const season = mlaSeasonFromSlug(tail[2] ?? '');
			const name =
				season === null || !payload.settings.showMajorLeagueArkham
					? undefined
					: mlaSeason(season)?.en.name;
			if (name) out.push({ label: name, href: `${base}/standalones/mla/${tail[2]}` });
		} else if (segment && segment !== 'customize') {
			// standalones / scenario
			const scenario = scenarioFromSlug(segment);
			const name =
				payload.standalones.find((s) => s.scenario === scenario)?.name ??
				scenarioName('side', scenario);
			out.push({ label: name, href: `${base}/standalones/${segment}` });
		}
	}
	return out;
}

/** The profile's sections, from its home page: those the profile's settings show. A
 *  player-cards-only build keeps the campaign sections as teasers. */
export function homeNav(
	data: ProfilePayload,
	base: string,
	teaseCampaigns: boolean = playerCardsOnly
): NavGroup[] {
	const sections: { needs: Needs; link: NavLink; when?: boolean }[] = [
		{
			needs: 'playerCards',
			link: {
				label: m.home_nav_cards_label(),
				href: `${base}/cards`
			}
		},
		{
			needs: 'investigators',
			link: {
				label: m.home_nav_investigators_label(),
				href: `${base}/investigators`
			}
		},
		{
			needs: 'campaigns',
			link: {
				label: m.home_nav_campaigns_label(),
				href: `${base}/campaigns`
			}
		},
		{
			needs: 'standalones',
			// The solo play view keeps the profile's pages, so switching to it never drops one.
			when:
				data.standalones.length > 0 ||
				(data.settings.showMajorLeagueArkham && data.majorLeagueArkham.length > 0) ||
				data.soloView === true,
			link: {
				label: m.home_nav_standalones_label(),
				href: `${base}/standalones`
			}
		}
	];
	const links = sections.flatMap((s): NavLink[] => {
		// The teaser leaves out the standalones a profile doesn't track.
		if (teaseCampaigns && (s.needs === 'campaigns' || s.needs === 'standalones'))
			return s.needs === 'standalones' && !data.settings.showStandalones
				? []
				: [{ ...s.link, comingSoon: true }];
		return s.when !== false && shows(s.needs, data.settings) ? [s.link] : [];
	});
	return [{ links, large: true }];
}

const classLinks = (base: string, section: 'cards' | 'investigators'): NavLink[] =>
	Object.values(CardClass).map((cls) => ({
		label: classDisplayName(cls),
		href: `${base}/${section}/${cls}`,
		tone: classTone(cls).text
	}));

const subpageLinks = (base: string, subpages: CardSubpage[]): NavLink[] =>
	subpages.map((sub) => ({
		label: sub.name(),
		href: `${base}/cards/${sub.slug}`,
		tone: sub.byClass ? 'text-multiclass-700 dark:text-multiclass-300' : undefined
	}));

/** The Player Cards sub-pages: each category, then each class and the multi-class cards. */
export function cardsNav(base: string, card: string | null = null): NavGroup[] {
	const picked = card ? resolveCardSlug(card) : null;
	return [
		{
			title: m.cards_index_by_card(),
			links: [],
			choose: {
				label: picked ? cardLabel(picked) : m.cards_choose(),
				title: m.cards_choose(),
				current: picked !== null,
				card: picked?.code
			}
		},
		{
			title: m.cards_index_by_category(),
			links: subpageLinks(
				base,
				CARD_SUBPAGES.filter((sub) => !sub.byClass)
			)
		},
		{
			title: m.cards_index_by_class(),
			links: [
				...classLinks(base, 'cards'),
				...subpageLinks(
					base,
					CARD_SUBPAGES.filter((sub) => sub.byClass)
				)
			]
		}
	];
}

/** The Investigators sub-pages: one per class, one per stat, and one per investigator, of which
 *  `investigator` is the current page's. */
export function investigatorsNav(base: string, investigator: string | null = null): NavGroup[] {
	return [
		{
			title: m.investigators_index_by_investigator(),
			links: [],
			choose: {
				label: investigator ? investigatorName(investigator) : m.investigators_choose(),
				title: m.investigators_choose(),
				current: investigator !== null,
				card: investigator ?? undefined
			}
		},
		{ title: m.investigators_index_by_class(), links: classLinks(base, 'investigators') },
		{
			title: m.investigators_index_by_stat(),
			links: INVESTIGATOR_STAT_SLUGS.map((stat) => ({
				label: statDisplayName(stat),
				icon: statIcon(stat),
				href: `${base}/investigators/${stat}`
			}))
		}
	];
}

const CHAPTER_TITLE: Record<CampaignGroup, () => string> = {
	chapterOne: m.home_overview_group_chapter_one,
	chapterOneReturnTo: m.home_overview_group_chapter_one_return_to,
	chapterTwo: m.home_overview_group_chapter_two
};

/** Every tracked campaign's page by chapter, played or not, all lit: the band is a way to them. Return-to boxes combined
 *  into their original have no page, so none shows. */
export function campaignsNav(data: ProfilePayload, base: string): NavGroup[] {
	return ALL_CAMPAIGN_GROUPS.map((group): NavGroup => ({
		title: CHAPTER_TITLE[group](),
		links: data.clearGrid
			.filter((r) => campaignGroupOf(slugForFamily(r.family)) === group)
			.map((r) => ({
				label: r.name,
				href: `${base}/campaigns/${slugForFamily(r.family)}`,
				campaignCode: slugForFamily(r.family)
			}))
	})).filter((g) => g.links.length);
}

/** A standalone scenario's page. */
export function standaloneHref(base: string, s: Pick<StandaloneArchiveStat, 'scenario'>): string {
	return `${base}/standalones/${scenarioSlug(s.scenario)}`;
}

/** Every tracked standalone scenario's page by kind, as the Standalone Overview groups them, played
 *  or not, all lit. */
export function standalonesNav(data: ProfilePayload, base: string): NavGroup[] {
	const tiles = standaloneTiles(
		data.standalones,
		trackedProductList(data.settings.untrackedProducts),
		data.settings.trackChallenges
	);
	const link = (t: StandaloneTile): NavLink => ({
		label: t.name,
		href: standaloneHref(base, { scenario: t.scenario }),
		standalone: { catalogue: t.catalogue, scenario: t.scenario }
	});
	const groups = STANDALONE_GROUPS.map((group): NavGroup => ({
		title: STANDALONE_GROUP_LABEL[group](),
		links: tiles.filter((t) => t.group === group).map(link)
	}));
	groups.push({
		title: m.standalones_mla_nav(),
		links: (data.settings.showMajorLeagueArkham ? data.majorLeagueArkham : []).map((s) => ({
			label: mlaSeason(s.season)?.en.name ?? mlaSeasonShort(s.season),
			href: `${base}/standalones/mla/${mlaSeasonSlug(s.season)}`,
			mlaSeason: s.season
		}))
	});
	return groups.filter((g) => g.links.length);
}
