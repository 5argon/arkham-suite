/** Every campaign's own widgets, in the order the campaigns are listed. */
import type { CampaignWidgetModule } from '../widget-def';
import boa from './boa';
import cob from './cob';
import dwl from './dwl';
import eote from './eote';
import fhv from './fhv';
import notz from './notz';
import ptc from './ptc';
import tcu from './tcu';
import tdc from './tdc';
import tdea from './tdea';
import tdeb from './tdeb';
import tfa from './tfa';
import tic from './tic';
import tsk from './tsk';

export const CAMPAIGN_MODULES: CampaignWidgetModule[] = [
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
