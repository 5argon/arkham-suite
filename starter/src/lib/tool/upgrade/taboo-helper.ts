import type { Taboo, TabooLists } from '@5argon/arkham-kohaku';

export function getLatestTaboo(tabooLists: TabooLists): Taboo | null {
	if (tabooLists.length === 0) return null;

	const sorted = [...tabooLists].sort((a, b) => {
		return new Date(b.date_start).getTime() - new Date(a.date_start).getTime();
	});

	return sorted[0];
}
