/** The `[investigator]` segment under a profile's investigators page: a card code (`01001`,
 *  `10016a`). Whether it is an investigator is the page's business. */
export const match = (param: string): boolean => /^\d{5}[a-z]?$/.test(param);
