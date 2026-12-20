/** Traces to Nowhere's own widget and its page layout. */
import * as m from '$lib/paraglide/messages.js';
import { standaloneKey } from '../../../standalones/define';
import { standaloneWidgets } from '../../widget-def';
import { standaloneLayout } from './layout';

const KEY = standaloneKey('side', 'traces_to_nowhere');

export default standaloneWidgets(
	KEY,
	[
		{
			id: 'ttnCulprit',
			slug: 'the-culprit',
			label: m.standalone_ttn_culprit_title,
			scenario: 'traces_to_nowhere'
		}
	],
	() => standaloneLayout(KEY, { halves: ['ttnCulprit'] })
);
