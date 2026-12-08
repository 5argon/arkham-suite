/** The Scarlet Keys' Time Passed calendar, as printed in the campaign log. */

/** Spots on the printed calendar; time can run past them. */
export const TIME_TRACK_SPOTS = 35;
/** Spots in one row of the calendar. */
export const TIME_TRACK_ROW = 7;

/** The letters printed in the calendar, by spot. */
export const TIME_TRACK_MARKS: Readonly<Record<number, string>> = {
	7: 'α',
	10: 'ε',
	15: 'β',
	20: 'ζ',
	24: 'γ',
	35: 'Ω'
};
