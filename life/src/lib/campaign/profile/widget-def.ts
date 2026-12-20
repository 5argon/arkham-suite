import type { CardCode } from '@5argon/arkham-kohaku';
import { scenarioName } from '$lib/campaign/records/campaign-log-source';
import type { Needs, PaneId, ProfileRow, SharedPaneId } from './profile-settings';

/** An option the layout editor offers for a placed widget, stored in the slot's `config`. */
export type WidgetConfigOption =
	| { kind: 'toggle'; key: string; label: () => string }
	| { kind: 'count'; fallback: number; choices: number[] };

export interface WidgetDef {
	id: string;
	/** Its anchor in the URL, so people's links depend on it: it stays when the label changes. Unique
	 *  among the widgets a page can hold. */
	slug: string;
	label: () => string;
	/** Label on a class page, e.g. "Guardian Permanent Cards". */
	classLabel?: (a: { cls: string }) => string;
	/** Label on an investigator's page where it depends on them, e.g. "Non-Guardian Tactic Card Usage"
	 *  (`cls` is their class). */
	investigatorLabel?: (a: { investigator: CardCode; cls: string }) => string;
	/** Panes the picker offers it on. */
	panes: PaneId[];
	primaryPane: PaneId;
	/** Campaign slug of a campaign-specific widget. */
	campaign?: string;
	/** Page key (`side.the_eternal_slumber`) of a standalone-specific widget. */
	standalone?: string;
	/** Canonical codes of the investigators an investigator-specific widget is for. */
	investigators?: readonly CardCode[];
	/** The Major League Arkham season of a season page's widget. */
	majorLeagueArkham?: number;
	/** The scenario a passport widget covers; its encounter icon joins the frame title. */
	scenario?: string;
	/** Only fits a full-width row. */
	fullWidth?: boolean;
	/** A Standalones home widget that, when the profile tracks Standalone Mode apart, can count
	 *  Standalone Mode plays alone (the switch every widget of a standalone page has). */
	standaloneScoped?: boolean;
	/** In the picker but placed by no default layout; a test holds every shared widget to it. */
	defaultHidden?: boolean;
	/** Tab art, a static path. */
	image?: string;
	/** Why it shows the cards it does, for whoever reviews a change to its card list (widget-cards.test):
	 *  what the page's investigator wants from them, and what is left out on purpose. Not on the site. */
	why?: string;
	/** Needs the Extra tab: `full` leaves the page in log-only mode, `partial` hides some sections and
	 *  gains an "Ignore non-log data" toggle. What decks give is never hidden by it. */
	nonLog?: 'full' | 'partial';
	/** What it is read from; the profile's settings hide it when that is hidden. A widget of the
	 *  deck pages that also shows a few things from campaign records (wins, endings) needs
	 *  `playerCards` or `investigators`, and its view takes a `campaigns` prop to drop them. */
	needs: Needs;
	config?: WidgetConfigOption[];
}

/** The Player Cards and Investigators pages: everything on them is read from decks. */
export const DECK_PANES: readonly SharedPaneId[] = [
	'cardsHome',
	'cardClassDetail',
	'cardsCore',
	'cardsAsset',
	'cardsEvent',
	'cardsSkill',
	'cardsKeywords',
	'cardsTraits',
	'cardsLevels',
	'cardsFunction',
	'cardsExtra',
	'cardsIllustrator',
	'cardsMultiClass',
	'cardDetail',
	'investigatorsHome',
	'investigatorClassDetail',
	'investigatorDetail'
];

export const full = (id: string): ProfileRow => ({ kind: 'full', slot: { id } });

export const split = (left: string | null, right: string | null): ProfileRow => ({
	kind: 'split',
	left: left ? { id: left } : null,
	right: right ? { id: right } : null
});

type CampaignWidgetInput = Omit<
	WidgetDef,
	'label' | 'panes' | 'primaryPane' | 'campaign' | 'needs'
> & {
	/** Defaults to the scenario's campaign-data name. */
	label?: () => string;
};

export interface CampaignWidgetModule {
	slug: string;
	widgets: WidgetDef[];
	/** The campaign page's default layout; fresh rows on every call. */
	layout: () => ProfileRow[];
}

/** A campaign's own widgets (offered only on its detail page) and its default page layout. */
export function campaignWidgets(
	slug: string,
	widgets: CampaignWidgetInput[],
	layout: () => ProfileRow[]
): CampaignWidgetModule {
	return {
		slug,
		layout,
		widgets: widgets.map((w) => ({
			...w,
			label: w.label ?? (() => (w.scenario ? scenarioName(slug, w.scenario) : '')),
			panes: ['campaignDetail'],
			primaryPane: 'campaignDetail',
			campaign: slug,
			// A campaign's page is its records.
			needs: 'campaigns' as const
		}))
	};
}

type StandaloneWidgetInput = Omit<
	WidgetDef,
	'panes' | 'primaryPane' | 'campaign' | 'standalone' | 'needs'
>;

export interface StandaloneWidgetModule {
	key: string;
	widgets: WidgetDef[];
	/** The standalone page's default layout; fresh rows on every call. */
	layout: () => ProfileRow[];
}

/** A standalone scenario's own widgets (offered only on its page) and its default page layout. */
export function standaloneWidgets(
	key: string,
	widgets: StandaloneWidgetInput[],
	layout: () => ProfileRow[]
): StandaloneWidgetModule {
	return {
		key,
		layout,
		widgets: widgets.map((w) => ({
			...w,
			panes: ['standaloneDetail'],
			primaryPane: 'standaloneDetail',
			standalone: key,
			// A standalone's page is its records.
			needs: 'standalones' as const
		}))
	};
}

type MajorLeagueArkhamWidgetInput = Omit<
	WidgetDef,
	'panes' | 'primaryPane' | 'majorLeagueArkham' | 'needs'
>;

export interface MajorLeagueArkhamWidgetModule {
	season: number;
	widgets: WidgetDef[];
	/** The season page's layout; fresh rows on every call. */
	layout: () => ProfileRow[];
}

/** A Major League Arkham season's widgets (only on its page) and the page's layout. */
export function majorLeagueArkhamWidgets(
	season: number,
	widgets: MajorLeagueArkhamWidgetInput[],
	layout: () => ProfileRow[]
): MajorLeagueArkhamWidgetModule {
	return {
		season,
		layout,
		widgets: widgets.map((w) => ({
			...w,
			panes: ['majorLeagueArkhamSeason'],
			primaryPane: 'majorLeagueArkhamSeason',
			majorLeagueArkham: season,
			// Its rounds are Standalone Archives.
			needs: 'standalones' as const
		}))
	};
}

type InvestigatorWidgetInput = Omit<
	WidgetDef,
	'panes' | 'primaryPane' | 'campaign' | 'standalone' | 'investigators' | 'needs' | 'nonLog'
>;

export interface InvestigatorWidgetModule {
	investigators: readonly CardCode[];
	widgets: WidgetDef[];
}

/** Some investigators' own widgets, on their pages only, in this order. */
export function investigatorWidgets(
	investigators: readonly CardCode[],
	widgets: InvestigatorWidgetInput[]
): InvestigatorWidgetModule {
	return {
		investigators,
		widgets: widgets.map((w) => ({
			...w,
			panes: ['investigatorDetail'],
			primaryPane: 'investigatorDetail',
			investigators,
			// They read the cards in its decks. Its page itself needs the investigators.
			needs: 'playerCards' as const
		}))
	};
}
