import type { Component } from 'svelte';
import type { Card, CardCode } from '@5argon/arkham-kohaku';
import type { BespokeBlobs, BespokeFamily } from '$lib/campaign/campaigns/registry';
import type { StandaloneBespokeKey, StandaloneBlobs } from '$lib/campaign/standalones/registry';
import type { InvestigatorStatSlug } from '$lib/campaign/profile/investigator-stat-slugs';
import type { CardRule } from '$lib/campaign/utils/card-query';
import type { WidgetSlot } from '$lib/campaign/profile/profile-settings';
import type { WidgetDef } from '$lib/campaign/profile/widget-def';
import type { ProfilePayload } from '$lib/profile/profile-types';
import type { CampaignWidgetProps, WidgetContext } from './widget-context';

/** Everything a renderer may read to build its component's props. */
export interface RenderContext {
	payload: ProfilePayload;
	def: WidgetDef;
	slot: WidgetSlot;
	/** Set on a campaign detail page. */
	family: string | null;
	/** Set on a class detail page. */
	classFilter: string | null;
	/** Set on a by-stat page of the investigators. */
	stat: InvestigatorStatSlug | null;
	/** Set on an investigator's page: their canonical printing. */
	investigator: string | null;
	/** Set on a player card's page: its canonical code. */
	card: string | null;
	ctx: WidgetContext;
	/** The page campaign's aggregate. */
	blob: unknown;
	/** A standalone widget counts Standalone Mode plays alone (the switch the Standalones pages share). */
	modeOnly: boolean;
	/** Rows of the page's campaign, or every row on an aggregate page. */
	slice<T extends { family: string }>(rows: T[]): T[];
	/** The page campaign's row. */
	pick<T extends { family: string }>(rows: T[]): T | null;
}

export interface WidgetRenderer {
	// The props builder is typed against the component where the renderer is declared.
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	component: Component<any>;
	props: (c: RenderContext) => object;
	/** Overrides the catalogue label, e.g. to add a count. */
	title?: (c: RenderContext) => string;
	/** The widget has nothing to say on this page, so its slot is left out. */
	skip?: (c: RenderContext) => boolean;
	/** Its cards as a search on arkham.build, for a widget whose filter BuildQL says exactly. */
	search?: (c: RenderContext) => CardSearch | null;
	/** Every card it can show for an investigator (null on a page of none) whatever the profile owns, by
	 *  canonical code. widget-cards.test keeps these lists as reviewed. */
	cards?: (investigator: CardCode | null) => ReadonlySet<CardCode>;
	/** The same list as a query among tags, for the tags package to work it out without this site
	 *  (`tags/reference/widgets.json`); null when no query says it. */
	rule?: (investigator: CardCode | null) => CardRule | null;
	/** The parts its dropdown narrows the list to, each kept as a list too. */
	choices?: () => { value: string; label: string; has: (card: Card) => boolean }[];
}

/** A widget's cards as a BuildQL query. */
export interface CardSearch {
	/** What the page narrows to: the investigator's access, the class. */
	scope: string | null;
	/** What the widget is about; empty when it is the whole scope. */
	query: string;
}

export function widget<P extends object>(
	component: Component<P>,
	props: (c: RenderContext) => P,
	title?: (c: RenderContext) => string
): WidgetRenderer {
	return { component: component as Component<object>, props, title };
}

type CampaignEntry<B> =
	| Component<CampaignWidgetProps<B>>
	| {
			component: Component<CampaignWidgetProps<B>>;
			props?: object;
			title?: (c: RenderContext, blob: B | null) => string;
			/** Leaves the widget out of the page. */
			skip?: (c: RenderContext) => boolean;
	  };

/** A campaign widget whose component also takes fixed props, e.g. which villager it shows. */
export function withProps<B, E extends object>(
	component: Component<CampaignWidgetProps<B> & E>,
	props: E
): { component: Component<CampaignWidgetProps<B>>; props: E } {
	return { component: component as unknown as Component<CampaignWidgetProps<B>>, props };
}

/** Renderers for one campaign's widgets, each given the family's aggregate and the slot context. */
export function campaignRenderers<F extends BespokeFamily>(
	_family: F,
	entries: Record<string, CampaignEntry<NonNullable<BespokeBlobs[F]>>>
): Record<string, WidgetRenderer> {
	type B = NonNullable<BespokeBlobs[F]>;
	return Object.fromEntries(
		Object.entries(entries).map(([id, entry]) => {
			const { component, props, title, skip } =
				typeof entry === 'function'
					? { component: entry, props: undefined, title: undefined, skip: undefined }
					: entry;
			const renderer: WidgetRenderer = {
				component: component as Component<object>,
				props: (c) => ({ ...props, blob: c.blob as B | null, ctx: c.ctx }),
				title: title && ((c) => title(c, c.blob as B | null)),
				...(skip ? { skip } : {})
			};
			return [id, renderer];
		})
	);
}

/** Renderers for one standalone page's own widgets, each given that page's aggregate and the slot context. */
export function standaloneRenderers<K extends StandaloneBespokeKey>(
	_key: K,
	entries: Record<string, Component<CampaignWidgetProps<NonNullable<StandaloneBlobs[K]>>>>
): Record<string, WidgetRenderer> {
	type B = NonNullable<StandaloneBlobs[K]>;
	return Object.fromEntries(
		Object.entries(entries).map(([id, component]) => {
			const renderer: WidgetRenderer = {
				component: component as Component<object>,
				props: (c) => ({ blob: c.blob as B | null, ctx: c.ctx })
			};
			return [id, renderer];
		})
	);
}
