import { browser } from '$app/env';

export const STORAGE_KEYS = {
	THEME: 'arkham-starter-theme',
	EVERGREEN_DRAFT: 'arkham-starter-evergreen-team-draft',
	STARTER_TEAM: 'arkham-starter-starter-team',
	TRANSIENT_DECKS: 'arkham-starter-transient-decks'
} as const;

export function getFromStorage<T = string>(key: string, defaultValue: T): T {
	if (!browser) {
		return defaultValue;
	}

	try {
		const item = localStorage.getItem(key);
		if (item === null) {
			return defaultValue;
		}
		// Try to parse as JSON, fallback to string
		try {
			return JSON.parse(item) as T;
		} catch {
			return item as T;
		}
	} catch (error) {
		console.warn(`Failed to get item from localStorage: ${key}`, error);
		return defaultValue;
	}
}

export function saveToStorage<T>(key: string, value: T): void {
	if (!browser) {
		return;
	}

	try {
		const serialized = typeof value === 'string' ? value : JSON.stringify(value);
		localStorage.setItem(key, serialized);
	} catch (error) {
		console.warn(`Failed to save item to localStorage: ${key}`, error);
	}
}

export function removeFromStorage(key: string): void {
	if (!browser) {
		return;
	}

	try {
		localStorage.removeItem(key);
	} catch (error) {
		console.warn(`Failed to remove item from localStorage: ${key}`, error);
	}
}

export const themeStorage = {
	get(): 'light' | 'dark' {
		return getFromStorage(STORAGE_KEYS.THEME, 'light') as 'light' | 'dark';
	},
	set(theme: 'light' | 'dark'): void {
		saveToStorage(STORAGE_KEYS.THEME, theme);
	}
};
