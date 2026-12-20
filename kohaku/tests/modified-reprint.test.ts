import { describe, expect, it } from 'vitest';

import {
  isSignificantModifiedReprint,
  modifiedReprints,
  significantModifiedReprints,
} from '../src/utility/card/modified-reprint.js';

describe('modified reprints', () => {
  it('lists each card once', () => {
    expect(new Set(modifiedReprints).size).toBe(modifiedReprints.length);
  });

  it('the significant ones are all modified reprints', () => {
    for (const code of significantModifiedReprints) {
      expect(modifiedReprints).toContain(code);
    }
  });

  it('tells Machete and Guts apart from Ward of Protection, and either from an original', () => {
    expect(isSignificantModifiedReprint({ code: '12020' })).toBe(true);
    expect(isSignificantModifiedReprint({ code: '12090' })).toBe(true);
    expect(modifiedReprints).toContain('12065');
    expect(isSignificantModifiedReprint({ code: '12065' })).toBe(false);
    expect(modifiedReprints).not.toContain('01020');
  });
});
