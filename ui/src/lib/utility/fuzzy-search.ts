import Fuse from 'fuse.js';

/**
 * The items matching a typed query, best first, with the same fuzzy matching as `SearchableDropdown`.
 * An empty query keeps every item in its order. A match may be anywhere in a long field, such as a
 * card's rule text.
 */
export function fuzzySearch<T>(
	items: readonly T[],
	keys: string[],
	query: string,
	threshold = 0.3
): T[] {
	if (!query.trim()) return [...items];
	return new Fuse(items, {
		keys,
		threshold,
		ignoreLocation: true,
		isCaseSensitive: false,
		ignoreDiacritics: true,
		shouldSort: true
	})
		.search(query.trim())
		.map((r) => r.item);
}
