/** One entry of a {@link Menu}. */
export interface MenuItem {
	label: string;
	/** URL to navigate to, or what to do. */
	onClick: string | (() => void);
	disabled?: boolean;
	/** A short note after the label, such as why it is disabled ("Coming soon"). */
	hint?: string;
	/** Its keyboard shortcut, shown at the right ("⌘S"). */
	shortcut?: string;
	/** A line parts it from the items before. */
	separated?: boolean;
}

/** One menu of an app's menu bar. */
export interface Menu {
	label: string;
	items: MenuItem[];
}

/** A menu with nothing to pick: every item is disabled, so its title is too. */
export function menuDisabled(menu: Menu): boolean {
	return menu.items.length > 0 && menu.items.every((item) => item.disabled);
}
