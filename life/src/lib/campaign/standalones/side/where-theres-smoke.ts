/** Where There's Smoke, There's Fire (Week of Arkham Horror 2026): how each play ended. Every ending
 *  is worded by what it wrote in the Campaign Log. */
import { defineStandalonePage } from '../define';
import type { StandaloneRules } from '../rules';

const S = 'where_theres_smoke_theres_fire';

export const WSF_RULES: StandaloneRules = {
	scenario: S,
	prefix: 'wsf',
	// R1 and R2 write the same note, so only their resolutions tell them apart.
	endings: [
		{ id: 'severed', kind: 'win', resolutions: ['R1'] },
		{ id: 'new_ritual', kind: 'win', resolutions: ['R2'] },
		{ id: 'half', kind: 'win', resolutions: ['R5'], notes: ['half_of_arkham_burned'] },
		{ id: 'most', kind: 'loss', resolutions: ['R4'], notes: ['most_of_arkham_burned'] },
		{ id: 'ash', kind: 'loss', resolutions: ['R3'], notes: ['arkham_burned_to_ash'] }
	]
};

export const buildWhereTheresSmoke = defineStandalonePage(WSF_RULES);
