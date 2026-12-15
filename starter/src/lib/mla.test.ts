import { describe, expect, it } from 'vitest';

import { mlaPick } from './mla';

describe('mlaPick', () => {
	it('picks 1P with a plain click', () => {
		expect(mlaPick([], 'a', false)).toEqual(['a']);
		expect(mlaPick(['a'], 'b', false)).toEqual(['b']);
	});

	it('makes the first pick 1P even as the second player', () => {
		expect(mlaPick([], 'a', true)).toEqual(['a']);
		expect(mlaPick(['a'], 'a', true)).toEqual(['a']);
	});

	it('adds 2P as the second player', () => {
		expect(mlaPick(['a'], 'b', true)).toEqual(['a', 'b']);
	});

	it('keeps two players once there are two', () => {
		expect(mlaPick(['a', 'b'], 'c', false)).toEqual(['c', 'b']);
		expect(mlaPick(['a', 'b'], 'c', true)).toEqual(['a', 'c']);
		expect(mlaPick(['a', 'b'], null, false)).toEqual(['a', 'b']);
		expect(mlaPick(['a', 'b'], null, true)).toEqual(['a', 'b']);
	});

	it("swaps when one player picks the other's investigator", () => {
		expect(mlaPick(['a', 'b'], 'b', false)).toEqual(['b', 'a']);
		expect(mlaPick(['a', 'b'], 'a', true)).toEqual(['b', 'a']);
		expect(mlaPick(['a', 'b'], 'a', false)).toEqual(['a', 'b']);
		expect(mlaPick(['a', 'b'], 'b', true)).toEqual(['a', 'b']);
	});

	it('picks nobody from the empty square with one player', () => {
		expect(mlaPick(['a'], null, false)).toEqual([]);
		expect(mlaPick([], null, true)).toEqual([]);
	});
});
