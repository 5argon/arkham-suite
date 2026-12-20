/** A `supplies` Extra answer: each investigator's purchases from a supplies log section, stored as
 *  `<investigator>.<item>=<count>`, comma-joined. */

export interface SupplyPurchase {
	investigator: string;
	item: string;
	count: number;
}

/** The purchases a stored value records; malformed or zero parts are left out. */
export function parseSupplyPurchases(value: string | undefined): SupplyPurchase[] {
	return (value ?? '').split(',').flatMap((part) => {
		const match = /^([^.=]+)\.([^=]+)=(\d+)$/.exec(part.trim());
		const count = match ? Number(match[3]) : 0;
		return match && count > 0 ? [{ investigator: match[1], item: match[2], count }] : [];
	});
}

/** The stored value for `purchases`, zero counts left out. */
export const formatSupplyPurchases = (purchases: readonly SupplyPurchase[]): string =>
	purchases
		.filter((p) => p.count > 0)
		.map((p) => `${p.investigator}.${p.item}=${p.count}`)
		.join(',');
