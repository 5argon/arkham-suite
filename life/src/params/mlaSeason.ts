/** The `[season]` segment under `/standalones/mla/`: `s` and a season number. Whether the subject
 *  played that season is checked by the page. */
export const match = (param: string): boolean => /^s[1-9]\d*$/.test(param);
