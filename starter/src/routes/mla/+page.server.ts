import { mlaSeasonSummaries } from '$lib/server/mla';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => ({ seasons: mlaSeasonSummaries() });
