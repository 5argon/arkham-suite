import { describe, expect, it } from 'vitest';
import { parseProfileHandle, profileHandle } from './profile-handle';

describe('profile handle', () => {
	it('names a profile, or one of its sub-profiles', () => {
		expect(parseProfileHandle('AAA-AAA-AAA')).toEqual({
			main: 'AAA-AAA-AAA',
			sub: null,
			solo: false
		});
		const handle = profileHandle('AAA-AAA-AAA', 'BBB-BBB-BBB');
		expect(handle).toBe('AAA-AAA-AAA~BBB-BBB-BBB');
		expect(parseProfileHandle(handle)).toEqual({
			main: 'AAA-AAA-AAA',
			sub: 'BBB-BBB-BBB',
			solo: false
		});
		expect(profileHandle('AAA-AAA-AAA')).toBe('AAA-AAA-AAA');
	});

	it('names the solo play view of a profile or of its sub-profile', () => {
		expect(profileHandle('AAA-AAA-AAA', null, true)).toBe('AAA-AAA-AAA-solo');
		expect(parseProfileHandle('AAA-AAA-AAA-solo')).toEqual({
			main: 'AAA-AAA-AAA',
			sub: null,
			solo: true
		});
		const handle = profileHandle('AAA-AAA-AAA', 'BBB-BBB-BBB', true);
		expect(handle).toBe('AAA-AAA-AAA~BBB-BBB-BBB-solo');
		expect(parseProfileHandle(handle)).toEqual({
			main: 'AAA-AAA-AAA',
			sub: 'BBB-BBB-BBB',
			solo: true
		});
	});
});
