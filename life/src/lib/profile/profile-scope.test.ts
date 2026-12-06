import { describe, expect, it } from 'vitest';
import { isProfileScope } from './profile-scope';

describe('isProfileScope', () => {
	it('recognizes the scope words, case-sensitively', () => {
		expect(isProfileScope('private')).toBe(true);
		expect(isProfileScope('external')).toBe(true);
		expect(isProfileScope('gd')).toBe(true);
		expect(isProfileScope('dr')).toBe(true);
		expect(isProfileScope('my-name')).toBe(false);
		expect(isProfileScope('Private')).toBe(false);
	});
});
