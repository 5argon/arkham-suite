import { describe, expect, it } from 'vitest';

import { errorMessage } from './error-message';
import { DatabaseError } from './errors';

describe('errorMessage', () => {
	it('words a coded error, with its values', () => {
		expect(errorMessage(new DatabaseError('database-unrecognized'))).toMatch(/not a recognizable/);
		expect(errorMessage(new DatabaseError('database-version', { found: 2, expected: 3 }))).toBe(
			'This database uses an unsupported format (2; this app expects 3).'
		);
		expect(errorMessage(new DatabaseError('share-newer', { found: 9 }))).toMatch(/format 9/);
	});

	it('passes through an error without a code and falls back for a non-error', () => {
		expect(errorMessage(new SyntaxError('Unexpected token'))).toBe('Unexpected token');
		expect(errorMessage('nope')).toBe('That file could not be read.');
	});
});
