/** The look shared by the tables of decks, one line per deck. */

/** A column's heading. */
export const TABLE_HEAD =
	'text-primary-500 px-2 py-1.5 text-left text-xs font-semibold whitespace-nowrap';
/** A cell, kept to one line. */
export const TABLE_CELL = 'px-2 py-1 whitespace-nowrap';
/** The first column, which stays while the rest scroll sideways: on the table's own ground so the
 *  scrolled columns pass under it. */
export const TABLE_STAY =
	'bg-primary-50 dark:bg-primary-900 border-primary-200 dark:border-primary-700 sticky left-0 z-10 border-r';
/** The box around a table, which scrolls sideways when the table is wider. */
export const TABLE_BOX =
	'border-primary-200 dark:border-primary-700 overflow-x-auto rounded border text-sm text-black dark:text-white';
