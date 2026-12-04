import { describe, expect, it } from 'vitest';

import { curatedTags, hasCuratedTag } from '../src/utility/card/curated-tag.js';

describe('curated tags', () => {
  it('list each card once, in card number order', () => {
    for (const codes of Object.values(curatedTags)) {
      expect([...codes]).toEqual([...new Set<string>(codes)].sort());
    }
  });

  it('a reprint belongs with its original', () => {
    expect(hasCuratedTag({ code: '07018' }, 'bless')).toBe(true); // Blessed Blade
    expect(hasCuratedTag({ code: '99999', duplicateOf: '07018' }, 'bless')).toBe(true);
    expect(hasCuratedTag({ code: '07018' }, 'curse')).toBe(false);
    // Physical Training of the Revised Core Set.
    expect(hasCuratedTag({ code: '01517', duplicateOf: '01017' }, 'resourceTalent')).toBe(true);
  });

  it('a card can have both', () => {
    expect(hasCuratedTag({ code: '07033' }, 'bless')).toBe(true); // Token of Faith
    expect(hasCuratedTag({ code: '07033' }, 'curse')).toBe(true);
  });
});
