import { defineParams } from '@sveltejs/kit/params';
import { match as campaignSlug } from './campaignSlug.ts';
import { match as cardCode } from './cardCode.ts';
import { match as cardSection } from './cardSection.ts';
import { match as investigatorSlug } from './investigatorSlug.ts';
import { match as investigatorStat } from './investigatorStat.ts';
import { match as mlaSeason } from './mlaSeason.ts';
import { match as playerClass } from './playerClass.ts';
import { match as profileScope } from './profileScope.ts';
import { match as standaloneScenario } from './standaloneScenario.ts';

/**
 * SvelteKit reads every route matcher from this module, and `vite build` imports it with plain
 * Node. So this module and everything it reaches may import only packages and relative `.ts` files
 * with their extension: no `$lib`, no JSON, no TypeScript-only syntax such as enums. A matcher that
 * needs app data (which investigators exist) checks the segment's shape and leaves the rest to its
 * page.
 *
 * Each per-file `match` is a boolean predicate over the raw segment; a matcher accepts by returning
 * the segment unchanged.
 */
const accept = (test: (param: string) => boolean) => (param: string) =>
	test(param) ? param : undefined;

export const params = defineParams({
	campaignSlug: accept(campaignSlug),
	cardCode: accept(cardCode),
	cardSection: accept(cardSection),
	investigatorSlug: accept(investigatorSlug),
	investigatorStat: accept(investigatorStat),
	mlaSeason: accept(mlaSeason),
	playerClass: accept(playerClass),
	profileScope: accept(profileScope),
	standaloneScenario: accept(standaloneScenario)
});
