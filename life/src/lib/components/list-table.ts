/** The look shared by the list tables (`ListTable`), one line per deck or per record. */

/** A column's heading. */
export const TABLE_HEAD =
	'text-primary-500 px-2 py-1.5 text-left text-xs font-semibold whitespace-nowrap';
/** A cell, kept to one line. Its pictures keep their size: an image that may shrink to its box
 *  (the base style's `max-width: 100%`) counts as no width when a column is sized, and a column of
 *  them would come out too narrow. */
export const TABLE_CELL = 'px-2 py-1 whitespace-nowrap [&_img]:max-w-none';
/** The first column, which stays while the rest scroll sideways: on the table's own ground so the
 *  scrolled columns pass under it. */
export const TABLE_STAY =
	'bg-primary-50 dark:bg-primary-900 border-primary-200 dark:border-primary-700 sticky left-0 z-10 border-r';
/** The last column, its buttons, which stays at the right edge while the rest scroll sideways. */
export const TABLE_STAY_END =
	'bg-primary-50 dark:bg-primary-900 border-primary-200 dark:border-primary-700 sticky right-0 z-10 border-l';
/** A line, tinted under the pointer. */
export const TABLE_ROW =
	'group border-primary-100 dark:border-primary-800 hover:bg-primary-100/60 dark:hover:bg-primary-800/40 border-b last:border-0';
/** A ticked line, while selecting: its own tint over the plain one, brighter under the pointer.
 *  Important, since the plain hover tint comes later in the stylesheet. */
export const TABLE_ROW_TICKED =
	'bg-secondary-100/60! hover:bg-secondary-200/70! dark:bg-secondary-900/30! dark:hover:bg-secondary-800/50!';
/** A line's cell in the first column. Its own ground hides the line's tint, so it lays the same
 *  tint over that ground. */
export const TABLE_STAY_CELL = `${TABLE_STAY} before:pointer-events-none before:absolute before:inset-0 before:-z-10 group-hover:before:bg-primary-100/60 dark:group-hover:before:bg-primary-800/40`;
/** A line's cell in the last column, tinted like `TABLE_STAY_CELL`. */
export const TABLE_STAY_END_CELL = `${TABLE_STAY_END} before:pointer-events-none before:absolute before:inset-0 before:-z-10 group-hover:before:bg-primary-100/60 dark:group-hover:before:bg-primary-800/40`;
/** The first (or last) cell of a ticked line, with the same tints as `TABLE_ROW_TICKED`. */
export const TABLE_STAY_TICKED =
	'before:bg-secondary-100/60! group-hover:before:bg-secondary-200/70! dark:before:bg-secondary-900/30! dark:group-hover:before:bg-secondary-800/50!';

/** While selecting, a click anywhere on a line flips its tick, except on its links and controls. */
export function clickFlipsTick(e: MouseEvent): boolean {
	return !(e.target as Element).closest('a, button, label, input');
}
