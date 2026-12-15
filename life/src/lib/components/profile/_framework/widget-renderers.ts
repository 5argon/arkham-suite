import type { CardCode } from '@5argon/arkham-kohaku';
import type { InvestigatorStatSlug } from '$lib/campaign/profile/investigator-stat-slugs';
import { investigatorClass } from '$lib/campaign/decks/card-identity';
import { statDisplayName } from '$lib/campaign/profile/profile-slugs';
import { WIDGET_CATALOGUE, type WidgetDef } from '$lib/campaign/profile/profile-widgets';
import * as m from '$lib/paraglide/messages.js';
import { INVESTIGATOR_RENDERERS } from './investigator-renderers';
import { SHARED_RENDERERS } from './shared-renderers';
import { SINGLE_CARD_RENDERERS } from './single-card-renderers';
import type { WidgetRenderer } from './widget-renderer';
import boa from '../campaigns/campaign/boa';
import cob from '../campaigns/campaign/cob';
import dwl from '../campaigns/campaign/dwl';
import eote from '../campaigns/campaign/eote';
import fhv from '../campaigns/campaign/fhv';
import notz from '../campaigns/campaign/notz';
import ptc from '../campaigns/campaign/ptc';
import tcu from '../campaigns/campaign/tcu';
import tdc from '../campaigns/campaign/tdc';
import tdea from '../campaigns/campaign/tdea';
import tdeb from '../campaigns/campaign/tdeb';
import tfa from '../campaigns/campaign/tfa';
import tic from '../campaigns/campaign/tic';
import tsk from '../campaigns/campaign/tsk';
import side from '../standalones/side';
import ttn from '../standalones/standalone/ttn';
import majorLeagueArkham from '../standalones/mla';

/** Every catalogue widget's renderer, by widget id. */
export const WIDGET_RENDERERS: Record<string, WidgetRenderer> = {
	...SHARED_RENDERERS,
	...SINGLE_CARD_RENDERERS,
	...notz,
	...dwl,
	...ptc,
	...tfa,
	...tcu,
	...tdea,
	...tdeb,
	...tic,
	...eote,
	...tsk,
	...fhv,
	...tdc,
	...boa,
	...cob,
	...ttn,
	...side,
	...majorLeagueArkham,
	...INVESTIGATOR_RENDERERS
};

/** Catalogue ids with no renderer; kept empty by a test. */
export const UNRENDERED_WIDGETS = WIDGET_CATALOGUE.filter((w) => !WIDGET_RENDERERS[w.id]).map(
	(w) => w.id
);

/** The frame title when the renderer has none: the catalogue label, with the class, the stat or the
 *  investigator on its page. */
export function defaultWidgetTitle(
	def: WidgetDef,
	classFilter: string | null,
	stat: InvestigatorStatSlug | null,
	investigator: CardCode | null
): string {
	if (investigator !== null && def.investigatorLabel)
		return def.investigatorLabel({
			investigator,
			cls: m.shared_class({ class: investigatorClass(investigator) })
		});
	const of = classFilter
		? m.shared_class({ class: classFilter })
		: stat
			? statDisplayName(stat)
			: null;
	if (of !== null && def.classLabel) return def.classLabel({ cls: of });
	return def.label();
}
