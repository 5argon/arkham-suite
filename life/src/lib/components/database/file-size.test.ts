import { describe, expect, it } from 'vitest';

import { fileSize } from './file-size';

describe('fileSize', () => {
	it('picks the unit by size', () => {
		expect(fileSize(512)).toMatch(/^512 byte/);
		expect(fileSize(841_600)).toBe('842 kB');
		expect(fileSize(999_600)).toBe('1 MB');
		expect(fileSize(1_234_567)).toBe('1.2 MB');
	});
});
