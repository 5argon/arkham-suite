import { CardClass } from '@5argon/arkham-kohaku';
import { investigatorName } from '$lib/campaign/decks/card-identity';
import { CARD_SUBPAGES } from '$lib/campaign/profile/profile-card-subpages';
import {
	classDisplayName,
	playedFamiliesFrom,
	resolveInvestigatorSlug,
	slugForFamily
} from '$lib/campaign/profile/profile-slugs';
import {
	ALL_CAMPAIGN_GROUPS,
	shows,
	type CampaignGroup,
	type Needs
} from '$lib/campaign/profile/profile-settings';
import { campaignGroupOf } from '$lib/campaign/utils/campaign-group';
import { resolveCardSubpageSlug } from '$lib/campaign/profile/profile-card-subpages';
import { campaignName } from '$lib/database/record-names';
import * as m from '$lib/paraglide/messages.js';
import type { ProfilePayload } from '$lib/profile/profile-types';
import { classTone } from '../_primitives/class-tone';

/** The investigator a slug names, as the page shows them; undefined for a class slug. */
function investigatorLabel(slug: string): string | undefined {
	const card = resolveInvestigatorSlug(slug);
	return card ? investigatorName(card.code) : undefined;
}

export interface Crumb {
	label: string;
	href: string;
}

export interface NavLink {
	label: string;
	href: string;
	/** A short line under the label; links with one are drawn as larger buttons. */
	detail?: string;
	/** Text colour classes, e.g. a card class's tone. */
	tone?: string;
	/** Drawn as the campaign's square instead of a text button; the label shows on hover. */
	campaignCode?: string;
}

export interface NavGroup {
	title?: string;
	links: NavLink[];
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
		if (slug)
			out.push({
				label: investigatorLabel(slug) ?? classDisplayName(slug),
				href: `${base}/investigators/${slug}`
			});
	} else if (section === 'standalones') {
		out.push({ label: m.framework_page_crumb_standalones(), href: `${base}/standalones` });
		// standalones / (pack | campaign) / [campaign] / scenario
		const scenario = tail.length > 2 ? tail[tail.length - 1] : undefined;
		if (scenario)
			out.push({
				label: payload.standalones.find((s) => s.scenario === scenario)?.name ?? scenario,
				href: `${base}/${tail.join('/')}`
			});
	}
	return out;
}

/** The profile's sections, from its home page: those the profile's settings show. */
export function homeNav(data: ProfilePayload, base: string): NavGroup[] {
	const sections: { needs: Needs; link: NavLink; when?: boolean }[] = [
		{
			needs: 'campaigns',
			link: {
				label: m.home_nav_campaigns_label(),
				href: `${base}/campaigns`,
				detail: m.home_nav_campaigns_blurb()
			}
		},
		{
			needs: 'playerCards',
			link: {
				label: m.home_nav_cards_label(),
				href: `${base}/cards`,
				detail: m.home_nav_cards_blurb()
			}
		},
		{
			needs: 'playerCards',
			link: {
				label: m.home_nav_investigators_label(),
				href: `${base}/investigators`,
				detail: m.home_nav_investigators_blurb()
			}
		},
		{
			needs: 'campaigns',
			when: data.standalones.length > 0,
			link: {
				label: m.home_nav_standalones_label(),
				href: `${base}/standalones`,
				detail: m.home_nav_standalones_blurb()
			}
		}
	];
	const links = sections
		.filter((s) => s.when !== false && shows(s.needs, data.settings))
		.map((s) => s.link);
	return [{ links }];
}

const classLinks = (base: string, section: 'cards' | 'investigators'): NavLink[] =>
	Object.values(CardClass).map((cls) => ({
		label: classDisplayName(cls),
		href: `${base}/${section}/${cls}`,
		tone: classTone(cls).text
	}));

/** The Player Cards sub-pages: each card type, then each class. */
export function cardsNav(base: string): NavGroup[] {
	return [
		{
			title: m.cards_index_by_type(),
			links: CARD_SUBPAGES.map((sub) => ({ label: sub.name(), href: `${base}/cards/${sub.slug}` }))
		},
		{ title: m.cards_index_by_class(), links: classLinks(base, 'cards') }
	];
}

/** The Investigators sub-pages, one per class. */
export function investigatorsNav(base: string): NavGroup[] {
	return [{ title: m.investigators_index_by_class(), links: classLinks(base, 'investigators') }];
}

const CHAPTER_TITLE: Record<CampaignGroup, () => string> = {
	chapterOne: m.home_overview_group_chapter_one,
	chapterOneReturnTo: m.home_overview_group_chapter_one_return_to,
	chapterTwo: m.home_overview_group_chapter_two
};

/** Every played campaign's page, by chapter. Return-to boxes combined into their original have no
 *  page, so none shows. */
export function campaignsNav(data: ProfilePayload, base: string): NavGroup[] {
	const played = playedFamiliesFrom(data.winLossRecord);
	const rows = data.clearGrid.filter((r) => played.has(r.family));
	return ALL_CAMPAIGN_GROUPS.map((group): NavGroup => ({
		title: CHAPTER_TITLE[group](),
		links: rows
			.filter((r) => campaignGroupOf(slugForFamily(r.family)) === group)
			.map((r) => ({
				label: r.name,
				href: `${base}/campaigns/${slugForFamily(r.family)}`,
				campaignCode: slugForFamily(r.family)
			}))
	})).filter((g) => g.links.length);
}
