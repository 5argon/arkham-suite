import { playerCardsOnly } from '$lib/features';
import { CardClass, type ArkhamInlineIcon } from '@5argon/arkham-kohaku';
import { investigatorName } from '$lib/campaign/decks/card-identity';
import { CARD_SUBPAGES, type CardSubpage } from '$lib/campaign/profile/profile-card-subpages';
import {
	classDisplayName,
	playedFamiliesFrom,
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
import { STANDALONE_MODE_SUFFIX, splitStandalonePage } from '$lib/campaign/standalones/define';
import { STANDALONE_GROUPS } from '$lib/campaign/standalones/standalone-product';
import { standaloneTiles, type StandaloneTile } from '$lib/campaign/outcomes/standalone-overview';
import { trackedProductList } from '$lib/campaign/utils/ownership';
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
	/** A square of something not played yet, dimmed; its page shows nothing played. */
	unplayed?: boolean;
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
		if (slug)
			out.push({
				label: resolveCardSubpageSlug(slug)?.name() ?? classDisplayName(slug),
				href: `${base}/cards/${slug}`
			});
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
		// standalones / (pack | campaign) / [campaign] / scenario[-standalone]
		const segment = tail.length > 2 ? tail[tail.length - 1] : undefined;
		if (segment) {
			const { key: scenario, modeOnly } = splitStandalonePage(segment);
			const catalogue = tail[1] === 'campaign' ? tail[2] : 'side';
			const name =
				payload.standalones.find((s) => s.scenario === scenario)?.name ??
				scenarioName(catalogue, scenario);
			out.push({
				label: modeOnly ? m.standalones_mode_page_title({ name }) : name,
				href: `${base}/${tail.join('/')}`
			});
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
			needs: 'playerCards',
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
			when: data.standalones.length > 0,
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
export function cardsNav(base: string): NavGroup[] {
	return [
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

/** Every tracked campaign's page by chapter, those not played yet dimmed. Return-to boxes combined
 *  into their original have no page, so none shows. */
export function campaignsNav(data: ProfilePayload, base: string): NavGroup[] {
	const played = playedFamiliesFrom(data.winLossRecord);
	return ALL_CAMPAIGN_GROUPS.map((group): NavGroup => ({
		title: CHAPTER_TITLE[group](),
		links: data.clearGrid
			.filter((r) => campaignGroupOf(slugForFamily(r.family)) === group)
			.map((r) => ({
				label: r.name,
				href: `${base}/campaigns/${slugForFamily(r.family)}`,
				campaignCode: slugForFamily(r.family),
				unplayed: !played.has(r.family)
			}))
	})).filter((g) => g.links.length);
}

/** A standalone scenario's page: its Scenario Pack's, or its campaign's. */
export function standaloneHref(
	base: string,
	s: Pick<StandaloneArchiveStat, 'catalogueCode' | 'scenario'>,
	modeOnly = false
): string {
	return s.catalogueCode === 'side'
		? `${base}/standalones/pack/${s.scenario}${modeOnly ? STANDALONE_MODE_SUFFIX : ''}`
		: `${base}/standalones/campaign/${s.catalogueCode}/${s.scenario}`;
}

/** Every tracked standalone scenario's page by kind, as the Standalone Overview groups them, those
 *  not played yet dimmed; then the pages of the Scenario Packs' Standalone Mode plays alone, when the
 *  profile keeps them apart. */
export function standalonesNav(data: ProfilePayload, base: string): NavGroup[] {
	const tiles = standaloneTiles(
		data.standalones,
		trackedProductList(data.settings.untrackedProducts)
	);
	const link = (t: StandaloneTile, modeOnly = false): NavLink => ({
		label: modeOnly ? m.standalones_mode_page_title({ name: t.name }) : t.name,
		href: standaloneHref(base, { catalogueCode: t.catalogue, scenario: t.scenario }, modeOnly),
		standalone: { catalogue: t.catalogue, scenario: t.scenario },
		unplayed: !t.stat
	});
	const groups = STANDALONE_GROUPS.map((group): NavGroup => ({
		title: STANDALONE_GROUP_LABEL[group](),
		links: tiles.filter((t) => t.group === group).map((t) => link(t))
	}));
	const modeTiles = standaloneTiles(data.standaloneModeOnly, []).filter(
		(t) => t.stat && t.catalogue === 'side'
	);
	groups.splice(STANDALONE_GROUPS.indexOf('campaign'), 0, {
		title: m.standalones_nav_mode(),
		links: modeTiles.map((t) => link(t, true))
	});
	return groups.filter((g) => g.links.length);
}
