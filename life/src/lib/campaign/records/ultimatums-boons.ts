/** The Ultimatums and Boons a campaign or standalone record can say it was played with: the general
 *  lists, and the campaign's own (Refractions), a Return To campaign taking those of the campaign it
 *  revisits. */
import {
	Boon,
	Campaign,
	EncounterSet,
	Refraction,
	Scenario,
	Ultimatum,
	chapterOneBoons,
	chapterOneRefractions,
	chapterOneUltimatums,
	chapterTwoBoons,
	chapterTwoRefractions,
	chapterTwoUltimatums,
	getScenarioData,
	refraction as refractionUtils,
	refractions,
	returnToCampaignOriginal
} from '@5argon/arkham-kohaku';
import { u } from '@5argon/arkham-string';
import type { CardCode } from '@5argon/arkham-kohaku';
import { canonCardCode } from '$lib/campaign/decks/card-identity';
import { parseDeckVersions } from '$lib/campaign/decks/deck-versions';
import { latestTaboo } from '$lib/campaign/utils/taboo';
import type { DeckRecord } from '$lib/database/document';
import { resolveProfileSettings, type OrthodoxyMode } from '$lib/campaign/profile/profile-settings';

export interface UltimatumBoonOption {
	/** kohaku `Ultimatum`, `Boon` or `Refraction` id, as stored on the record. */
	id: string;
	name: string;
	/** Stored with the Ultimatums or with the Boons. A Refraction is either. */
	kind: 'ultimatum' | 'boon';
	/** Its rule text, in Arkham markup, with a line break between paragraphs. */
	text: string;
	/** Its text opens with "Campaign Mode only." */
	campaignModeOnly: boolean;
	/** Listed for Epic Campaign Mode only, which its own text doesn't say. */
	epicCampaignModeOnly: boolean;
	/** A campaign's own one: the campaign, and for a scenario's own the scenario (as the campaign
	 *  log names it) and its encounter set. */
	refraction?: { campaign: Campaign; scenario?: string; encounterSet?: EncounterSet };
}

export interface UltimatumBoonOptions {
	ultimatums: UltimatumBoonOption[];
	boons: UltimatumBoonOption[];
	/** The campaigns' own, Ultimatums and Boons together: by campaign in the order given, then
	 *  the whole-campaign ones before each scenario's in scenario order. */
	refractions: UltimatumBoonOption[];
}

const KOHAKU_SCENARIOS = new Set<string>(Object.values(Scenario));
const REFRACTIONS = new Set<string>(Object.values(Refraction));

/** Whether an id is one of a campaign's own Ultimatums or Boons. */
export const isRefractionId = (id: string): boolean => REFRACTIONS.has(id);

const ULTIMATUMS = new Set<string>(Object.values(Ultimatum));
const BOONS = new Set<string>(Object.values(Boon));

/** Any Ultimatum, Boon or Refraction id's name and rule text (Arkham markup); an unknown id names
 *  itself. */
export function ultimatumBoonLabel(id: string): { name: string; text: string } {
	if (REFRACTIONS.has(id))
		return { name: u.refractionName(id as Refraction), text: u.refractionText(id as Refraction) };
	if (ULTIMATUMS.has(id))
		return { name: u.ultimatumName(id as Ultimatum), text: u.ultimatumText(id as Ultimatum) };
	if (BOONS.has(id)) return { name: u.boonName(id as Boon), text: u.boonText(id as Boon) };
	return { name: id, text: '' };
}

/** Its card image. */
export const ultimatumBoonImagePath = (id: string): string =>
	`/image/ultimatum-boon-refraction/${id}.webp`;

/** Each item once, in the first list's order, the second's after. */
const union = <T>(a: readonly T[], b: readonly T[]): T[] => [...new Set([...a, ...b])];

/** The scenario a Return To scenario revisits, or itself. */
function originalScenario(scenario: string): Scenario | null {
	if (!KOHAKU_SCENARIOS.has(scenario)) return null;
	return getScenarioData(scenario as Scenario)?.original ?? (scenario as Scenario);
}

/** The campaign's own ones that apply: all of them for a campaign, the whole-campaign ones and the
 *  scenario's own for a standalone. The whole-campaign ones first, then by scenario. */
function ownRefractions(campaignCode: string, scenario?: string) {
	const campaign = campaignCode as Campaign;
	const original = returnToCampaignOriginal[campaign] ?? campaign;
	const playedScenario = scenario === undefined ? undefined : originalScenario(scenario);
	const position = (s: Scenario | undefined) => (s ? getScenarioData(s).index : 0);
	return union(chapterOneRefractions, chapterTwoRefractions)
		.map((r) => refractions.find((d) => d.refraction === r))
		.filter((d) => d !== undefined)
		.filter((d) => d.campaign === original)
		.filter(
			(d) => scenario === undefined || d.scenario === undefined || d.scenario === playedScenario
		)
		.sort((a, b) => position(a.scenario) - position(b.scenario));
}

const generalOption = (
	id: string,
	kind: 'ultimatum' | 'boon',
	name: string,
	text: string,
	campaignModeOnly: boolean,
	epicCampaignModeOnly: boolean
): UltimatumBoonOption => ({ id, name, kind, text, campaignModeOnly, epicCampaignModeOnly });

/** What a record can pick from: the general lists, and the campaigns' own (for a standalone, its
 *  scenario's). The ones listed for Epic Campaign Mode only for an Epic Campaign (`epic`), whose
 *  campaigns pick together. */
export function ultimatumBoonOptions(
	campaignCodes: readonly string[],
	scenario?: string,
	epic = false
): UltimatumBoonOptions {
	const own = [
		...new Map(
			[...new Set(campaignCodes)]
				.flatMap((code) => ownRefractions(code, scenario))
				.map((d) => [d.refraction, d])
		).values()
	];
	return {
		ultimatums: union(chapterTwoUltimatums, chapterOneUltimatums)
			.map((id: Ultimatum) =>
				generalOption(
					id,
					'ultimatum',
					u.ultimatumName(id),
					u.ultimatumText(id),
					refractionUtils.isUltimatumCampaignModeOnly(id),
					refractionUtils.isUltimatumEpicCampaignModeOnly(id)
				)
			)
			.filter((o) => epic || !o.epicCampaignModeOnly),
		boons: union(chapterTwoBoons, chapterOneBoons)
			.map((id: Boon) =>
				generalOption(
					id,
					'boon',
					u.boonName(id),
					u.boonText(id),
					refractionUtils.isBoonCampaignModeOnly(id),
					refractionUtils.isBoonEpicCampaignModeOnly(id)
				)
			)
			.filter((o) => epic || !o.epicCampaignModeOnly),
		refractions: own.map((d) => ({
			id: d.refraction,
			name: u.refractionName(d.refraction),
			kind: d.refractionType,
			text: u.refractionText(d.refraction),
			campaignModeOnly: false,
			epicCampaignModeOnly: false,
			refraction: {
				campaign: d.campaign,
				...(d.scenario
					? {
							// A scenario in parts names its part by the encounter set (The Doom of Arkham:
							// Part II), which is the scenario id the campaign log uses.
							scenario: d.encounterSet ?? d.scenario,
							encounterSet: d.encounterSet ?? getScenarioData(d.scenario).representativeSet
						}
					: {})
			}
		}))
	};
}

/** The Refractions picked that the campaigns still offer, in their order. One of a campaign no longer
 *  among them (deleted from an Epic Campaign, or switched to another campaign) is dropped. */
export function keptRefractions(
	picked: { ultimatums?: readonly string[]; boons?: readonly string[] },
	campaignCodes: readonly string[],
	scenario?: string
): { ultimatums?: string[]; boons?: string[] } {
	const offered = ultimatumBoonOptions(campaignCodes, scenario).refractions.map((o) => o.id);
	const keep = (ids: readonly string[] | undefined) =>
		ids && [
			...ids.filter((id) => !isRefractionId(id)),
			...offered.filter((id) => ids.includes(id))
		];
	return { ultimatums: keep(picked.ultimatums), boons: keep(picked.boons) };
}

export interface OrthodoxyRule {
	/** Count it when no deck has a card the latest taboo list changes: the taboo list then changes
	 *  nothing, so it was as good as played with. */
	withoutTabooCards: boolean;
	/** Else: when every deck says it was built with a taboo list (`auto`), always, or only when
	 *  picked. */
	mode: OrthodoxyMode;
}

/** Why a record that doesn't pick the Ultimatum of Orthodoxy counts it. */
export type AutomaticOrthodoxy = 'noTabooCards' | 'tabooDecks' | 'always';

/** The cards the latest taboo list changes, by canonical code. */
let tabooChanged: ReadonlySet<string> | undefined;
function latestTabooCards(): ReadonlySet<string> {
	tabooChanged ??= new Set(latestTaboo().cards.map((c) => canonCardCode(c.code as CardCode)));
	return tabooChanged;
}

type DeckLike = Pick<DeckRecord, 'versions'>;

/** Every deck's list is known, and none ever had a card the latest taboo list changes. */
function noTabooCards(decks: readonly DeckLike[]): boolean {
	if (!decks.length) return false;
	const taboo = latestTabooCards();
	return decks.every((d) => {
		const versions = parseDeckVersions(d);
		return (
			versions.length > 0 &&
			versions.every((v) => v.entries.every(([code]) => !taboo.has(canonCardCode(code))))
		);
	});
}

/** Every deck's latest version says it was built with a taboo list, whichever. The Ultimatum is the
 *  whole team's, so one deck without leaves it off. */
function tabooDecks(decks: readonly DeckLike[]): boolean {
	if (!decks.length) return false;
	return decks.every((d) => {
		const latest = parseDeckVersions(d).at(-1);
		return latest?.tabooId != null;
	});
}

/** Why the Ultimatum of Orthodoxy counts for a record that doesn't pick it; null when it doesn't. */
export function automaticOrthodoxy(
	record: { ultimatums?: readonly string[]; decks: readonly DeckLike[] },
	rule: OrthodoxyRule
): AutomaticOrthodoxy | null {
	if (record.ultimatums?.includes(Ultimatum.Orthodoxy)) return null;
	if (rule.withoutTabooCards && noTabooCards(record.decks)) return 'noTabooCards';
	if (rule.mode === 'always') return 'always';
	if (rule.mode === 'auto' && tabooDecks(record.decks)) return 'tabooDecks';
	return null;
}

/** The Ultimatums a record counts as active: those picked, and Orthodoxy when Compile Settings count
 *  it. */
export function activeUltimatums(
	record: { ultimatums?: readonly string[]; decks: readonly DeckLike[] },
	rule: OrthodoxyRule
): readonly string[] {
	const picked = record.ultimatums ?? [];
	return automaticOrthodoxy(record, rule) ? [...picked, Ultimatum.Orthodoxy] : picked;
}

/** The Orthodoxy rule of a database's Compile Settings. */
export function orthodoxyRule(profileSettings: string | undefined): OrthodoxyRule {
	const settings = resolveProfileSettings(profileSettings);
	return { withoutTabooCards: settings.orthodoxyWithoutTabooCards, mode: settings.orthodoxyMode };
}
