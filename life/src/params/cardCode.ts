/** The `[card]` segment under a profile's Player Cards: a card code (`01020`, `09022a`). Whether it is
 *  a card the page shows is the page's business. */
export const match = (param: string): boolean => /^\d{5}[a-z]?$/.test(param);
