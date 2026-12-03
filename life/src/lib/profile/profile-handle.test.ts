import { describe, expect, it } from 'vitest';
import { parseProfileHandle, profileHandle } from './profile-handle';

describe('profile handle', () => {
	it('names a profile, or one of its sub-profiles', () => {
		expect(parseProfileHandle('AAA-AAA-AAA')).toEqual({ main: 'AAA-AAA-AAA', sub: null });
		const handle = profileHandle('AAA-AAA-AAA', 'BBB-BBB-BBB');
		expect(handle).toBe('AAA-AAA-AAA~BBB-BBB-BBB');
		expect(parseProfileHandle(handle)).toEqual({ main: 'AAA-AAA-AAA', sub: 'BBB-BBB-BBB' });
		expect(profileHandle('AAA-AAA-AAA')).toBe('AAA-AAA-AAA');
	});
});
