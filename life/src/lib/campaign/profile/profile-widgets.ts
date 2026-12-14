/** The widget catalogue: the shared widgets plus every campaign's, standalone's and investigator's
 *  own. */
import type { CardCode } from '@5argon/arkham-kohaku';
import { getCampaignLog } from '@5argon/arkham-campaign-data';
import {
	freshDefaultPanes,
	SHARED_PANES,
	shows,
	type PaneId,
	type ProfileRow,
	type ProfileSettings,
	type SharedPaneId
} from './profile-settings';
import {
	full,
	type CampaignWidgetModule,
	type StandaloneWidgetModule,
	type WidgetDef
} from './widget-def';
import { INVESTIGATOR_MODULES } from './widgets/investigators';
import { SHARED_WIDGETS } from './widgets/shared';
import boa from './widgets/boa';
import cob from './widgets/cob';
import dwl from './widgets/dwl';
import eote from './widgets/eote';
import fhv from './widgets/fhv';
import notz from './widgets/notz';
import ptc from './widgets/ptc';
import tcu from './widgets/tcu';
import tdc from './widgets/tdc';
import tdea from './widgets/tdea';
import tdeb from './widgets/tdeb';
import tfa from './widgets/tfa';
import tic from './widgets/tic';
import tsk from './widgets/tsk';
import {
	parseStandaloneKey,
	standaloneLayout,
	standaloneWidgetFits
} from './widgets/standalone/layout';
import side from './widgets/standalone/side';
import ttn from './widgets/standalone/ttn';

export type { WidgetDef } from './widget-def';

const CAMPAIGN_MODULES: CampaignWidgetModule[] = [
	notz,
	dwl,
	ptc,
	tfa,
	tcu,
	tdea,
	tdeb,
	tic,
	eote,
	tsk,
	fhv,
	tdc,
	boa,
	cob
];

const STANDALONE_MODULES: StandaloneWidgetModule[] = [ttn, ...side];

export const WIDGET_CATALOGUE: WidgetDef[] = [
	...SHARED_WIDGETS,
	...CAMPAIGN_MODULES.flatMap((c) => c.widgets),
	...STANDALONE_MODULES.flatMap((s) => s.widgets),
	...INVESTIGATOR_MODULES.flatMap((i) => i.widgets)
];

export const WIDGET_BY_ID: Record<string, WidgetDef> = Object.fromEntries(
	WIDGET_CATALOGUE.map((w) => [w.id, w])
);

export function widgetLabel(id: string): string {
	return WIDGET_BY_ID[id]?.label() ?? id;
}

export function isFullWidth(id: string): boolean {
	return !!WIDGET_BY_ID[id]?.fullWidth;
}

/** Whether the profile's settings hide a widget wherever it is placed: what it needs is hidden. */
export function isHiddenWidget(
	id: string,
	settings: Pick<
		ProfileSettings,
		'showCampaigns' | 'showPlayerCards' | 'showStandalones' | 'separateStandaloneMode'
	>
): boolean {
	const def = WIDGET_BY_ID[id];
	return !!def && !shows(def.needs, settings);
}

/** Not one campaign's, standalone's or investigator's own. */
export function isSharedWidget(w: WidgetDef): boolean {
	return !w.campaign && !w.standalone && !w.investigators;
}

let _layoutOrder: Map<string, Map<string, number>> | null = null;
/** Each shared pane's widgets in its default layout's order. */
function layoutOrder(): Map<string, Map<string, number>> {
	if (_layoutOrder) return _layoutOrder;
	const panes = freshDefaultPanes();
	_layoutOrder = new Map(
		SHARED_PANES.map((pane) => [
			pane,
			new Map(
				panes[pane]
					.flatMap((r) => (r.kind === 'full' ? [r.slot] : [r.left, r.right]))
					.flatMap((slot, i) => (slot ? [[slot.id, i] as const] : []))
			)
		])
	);
	return _layoutOrder;
}

/** The shared widgets a pane offers, in the order of its default layout; the ones it doesn't place
 *  follow in the order of their own page, the pages in their order. */
export function sharedWidgetsForPane(pane: PaneId): WidgetDef[] {
	const order = layoutOrder();
	const own = order.get(pane);
	const rank = (w: WidgetDef): [number, number, number] => {
		const here = own?.get(w.id);
		if (here !== undefined) return [0, here, 0];
		const home = w.primaryPane as SharedPaneId;
		return [1, SHARED_PANES.indexOf(home), order.get(home)?.get(w.id) ?? Infinity];
	};
	return WIDGET_CATALOGUE.map((w, i) => ({ w, i }))
		.filter(({ w }) => isSharedWidget(w) && w.panes.includes(pane))
		.map(({ w, i }) => ({ w, key: [...rank(w), i] }))
		.sort((a, b) => {
			for (let k = 0; k < a.key.length; k++) if (a.key[k] !== b.key[k]) return a.key[k] - b.key[k];
			return 0;
		})
		.map(({ w }) => w);
}

function bespokeWidgetsForCampaign(slug: string): WidgetDef[] {
	return CAMPAIGN_MODULES.find((c) => c.slug === slug)?.widgets ?? [];
}

function hasSpecialInteractions(slug: string): boolean {
	return Boolean(getCampaignLog(slug)?.db.specialInteractions?.some((s) => !s.optional));
}

/** Every widget a campaign's detail page may hold: the applicable shared ones and its own. */
export function campaignDetailWidgetIds(slug: string): string[] {
	const shared = sharedWidgetsForPane('campaignDetail').filter(
		(w) => w.id !== 'specialInteractions' || hasSpecialInteractions(slug)
	);
	return [...shared, ...bespokeWidgetsForCampaign(slug)].map((w) => w.id);
}

export function defaultCampaignLayout(slug: string): ProfileRow[] {
	const mod = CAMPAIGN_MODULES.find((c) => c.slug === slug);
	if (mod) return mod.layout();
	return [full('overview'), full('scenarioXp'), full('resolutionCoverage'), full('achievements')];
}

export function isStandaloneKey(key: string): boolean {
	return parseStandaloneKey(key) != null;
}

function bespokeWidgetsForStandalone(key: string): WidgetDef[] {
	return STANDALONE_MODULES.find((s) => s.key === key)?.widgets ?? [];
}

/** Every widget a standalone page may hold: the applicable shared ones and its own. */
export function standaloneDetailWidgetIds(key: string): string[] {
	const shared = sharedWidgetsForPane('standaloneDetail').filter((w) =>
		standaloneWidgetFits(w.id, key)
	);
	return [...shared, ...bespokeWidgetsForStandalone(key)].map((w) => w.id);
}

/** A standalone page's default rows. */
export function defaultStandaloneLayout(key: string): ProfileRow[] {
	return STANDALONE_MODULES.find((s) => s.key === key)?.layout() ?? standaloneLayout(key);
}

/** An investigator's own widgets, one full row each. Their page shows them below its shared layout. */
export function investigatorRows(code: CardCode): ProfileRow[] {
	return INVESTIGATOR_MODULES.filter((i) => i.investigators.includes(code)).flatMap((i) =>
		i.widgets.map((w) => full(w.id))
	);
}

export { parseStandaloneKey };
