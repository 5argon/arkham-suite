/** One entry of a {@link Menu}. */
export interface MenuItem {
	label: string;
	/** URL to navigate to, or what to do. */
	onClick: string | (() => void);
	disabled?: boolean;
	/** A line parts it from the items before. */
	separated?: boolean;
}

/** One menu of an app's menu bar. */
export interface Menu {
	label: string;
	items: MenuItem[];
}
