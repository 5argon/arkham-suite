import { describe, expect, it } from 'vitest';
import { formatSupplyPurchases, parseSupplyPurchases } from './supply-purchases';

describe('supply purchases', () => {
	it('round-trips, leaving out zero and malformed parts', () => {
		const value = '01004.provisions=2,01004.blanket=1,04001.map=1';
		expect(formatSupplyPurchases(parseSupplyPurchases(value))).toBe(value);
		expect(parseSupplyPurchases('01004.rope=0,junk,04001.map=1')).toEqual([
			{ investigator: '04001', item: 'map', count: 1 }
		]);
		expect(parseSupplyPurchases(undefined)).toEqual([]);
	});
});
