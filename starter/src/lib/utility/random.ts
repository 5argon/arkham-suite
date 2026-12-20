/**
 * A random item, avoiding `previous` when there is anything else to show so
 * pressing Randomize again always changes the result.
 */
export function pickRandom<T>(items: T[], previous: T | null): T | null {
	const pool = items.length > 1 ? items.filter((x) => x !== previous) : items;
	if (pool.length === 0) return null;
	return pool[Math.floor(Math.random() * pool.length)];
}
