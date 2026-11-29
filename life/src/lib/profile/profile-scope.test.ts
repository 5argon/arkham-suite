import { describe, expect, it } from 'vitest';
import { isProfileScope } from './profile-scope';

describe('isProfileScope', () => {
	it('recognizes the two scope words, case-sensitively', () => {
		expect(isProfileScope('private')).toBe(true);
		expect(isProfileScope('loaded')).toBe(true);
		expect(isProfileScope('my-name')).toBe(false);
		expect(isProfileScope('Private')).toBe(false);
	});
});
