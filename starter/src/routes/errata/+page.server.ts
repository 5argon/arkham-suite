import { errataVersions } from '$lib/server/errata';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => ({ versions: errataVersions() });
