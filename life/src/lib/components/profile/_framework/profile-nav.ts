import { CardClass } from '@5argon/arkham-kohaku';
import { CARD_SUBPAGES } from '$lib/campaign/profile/profile-card-subpages';
import { classDisplayName, resolveInvestigatorSlug } from '$lib/campaign/profile/profile-slugs';
import { resolveCardSubpageSlug } from '$lib/campaign/profile/profile-card-subpages';
import { campaignName } from '$lib/database/record-names';
import * as m from '$lib/paraglide/messages.js';
import type { ProfilePayload } from '$lib/profile/profile-types';
import { classTone } from '../_primitives/class-tone';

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
				label: resolveInvestigatorSlug(slug)?.name ?? classDisplayName(slug),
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

/** The profile's sections, from its home page. */
export function homeNav(data: ProfilePayload, base: string): NavGroup[] {
	const links: NavLink[] = [
		{
			label: m.home_nav_campaigns_label(),
			href: `${base}/campaigns`,
			detail: m.home_nav_campaigns_blurb()
		}
	];
	// Cards and Investigators are read from decks alone.
	if (!data.settings.campaignCategoriesOnly)
		links.push(
			{ label: m.home_nav_cards_label(), href: `${base}/cards`, detail: m.home_nav_cards_blurb() },
			{
				label: m.home_nav_investigators_label(),
				href: `${base}/investigators`,
				detail: m.home_nav_investigators_blurb()
			}
		);
	if (data.standalones.length)
		links.push({
			label: m.home_nav_standalones_label(),
			href: `${base}/standalones`,
			detail: m.home_nav_standalones_blurb()
		});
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
