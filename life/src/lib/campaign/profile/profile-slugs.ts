/** Profile URL slugs: a campaign's slug is its kohaku `Campaign` value (`tsk`), not its campaign-data
 *  code (`tskc`); a class slug is its `CardClass` value. */
import { getCampaignLog } from '@5argon/arkham-campaign-data';
import { Campaign, CardClass, type Card, type CardCode } from '@5argon/arkham-kohaku';
import {
	canonCardCode,
	canonInvestigator,
	canonPlayerCards,
	investigatorIdentities
} from '$lib/campaign/decks/card-identity';
import * as m from '$lib/paraglide/messages.js';
import { u as stringUtils } from '@5argon/arkham-string';
import { INVESTIGATOR_STAT_SLUGS, type InvestigatorStatSlug } from './investigator-stat-slugs';

const FAMILY_TO_SLUG = new Map<string, string>();
for (const c of Object.values(Campaign)) {
	const log = getCampaignLog(c);
	if (!log) continue;
	FAMILY_TO_SLUG.set(log.db.code, c as string);
}

/** A card class slug's display name; unknown slugs pass through. */
export function classDisplayName(slug: string): string {
	return (Object.values(CardClass) as string[]).includes(slug)
		? stringUtils.cardClass(slug as CardClass)
		: slug;
}

/** A by-stat page of the investigators by name: "Willpower 4+". */
export function statDisplayName(stat: InvestigatorStatSlug): string {
	return stat === 'other'
		? m.investigators_stat_other()
		: m.investigators_stat_dominant({ stat: m.investigators_stat({ stat }) });
}

/** Validate a by-stat URL slug. */
export function resolveStatSlug(slug: string): InvestigatorStatSlug | null {
	return INVESTIGATOR_STAT_SLUGS.find((s) => s === slug) ?? null;
}

export function slugForFamily(family: string): string {
	return FAMILY_TO_SLUG.get(family) ?? family;
}

export interface ResolvedCampaign {
	slug: string;
	family: string;
	name: string;
}

/** Resolve a campaign URL slug to its family, among the families that have a page. Returns null
 *  (→ 404) for an unknown campaign or one without a page. */
export function resolveCampaignSlug(
	slug: string,
	families: ReadonlySet<string>
): ResolvedCampaign | null {
	const log = getCampaignLog(slug);
	if (!log) return null;
	// Each campaign is its own family (Return-to included).
	const family = log.db.code;
	if (!families.has(family)) return null;
	return { slug, family, name: log.db.name };
}

/** Validate a card-class URL slug against the `CardClass` enum. */
export function resolveClassSlug(slug: string): CardClass | null {
	return (Object.values(CardClass) as string[]).includes(slug) ? (slug as CardClass) : null;
}

/** Families the player has actually played, from their win/loss records. */
export function playedFamiliesFrom(records: { family: string; plays: number }[]): Set<string> {
	return new Set(records.filter((r) => r.plays > 0).map((r) => r.family));
}

let _investigatorByCode: Map<CardCode, Card> | null = null;

/** An investigator's URL slug: their canonical printing's card code (`01001`, `12001`). */
export function investigatorSlug(code: CardCode): string {
	return canonInvestigator(code);
}

/** A player card's page under Player Cards: its canonical code. */
export const cardSlug = (code: CardCode): string => canonCardCode(code);

/** The player card behind a URL slug: a card a deck can be built with, other than a signature or a
 *  weakness, by its canonical code; null for anything else. */
export function resolveCardSlug(slug: string): Card | null {
	return canonPlayerCards().find((c) => c.code === slug) ?? null;
}

/** The investigator behind a URL slug; null for any code that is not one investigator's canonical
 *  printing. */
export function resolveInvestigatorSlug(slug: string): Card | null {
	_investigatorByCode ??= new Map(investigatorIdentities().map((c) => [c.code, c]));
	return _investigatorByCode.get(slug) ?? null;
}
