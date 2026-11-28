import { match as playerClass } from './playerClass.ts';

/** The `[investigator]` segment under a profile's investigators page: a name slug
 *  (`roland-banks`, `subject-5u-21`) that is not a class. Whether such an investigator exists is
 *  the page's business. */
export const match = (param: string): boolean =>
	/^[a-z0-9]+(-[a-z0-9]+)*$/.test(param) && !playerClass(param);
