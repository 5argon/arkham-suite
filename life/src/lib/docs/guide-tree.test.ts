import { describe, expect, it } from 'vitest';
import { guideParentPath, guidePages } from './guide-tree';
import { slugify } from './remark-doc-headings.js';

describe('guide pages', () => {
	const pages = guidePages();

	it.each(pages.map((p) => p.path))('%s has a title and sits under a page', (path) => {
		const page = pages.find((p) => p.path === path)!;
		expect(page.title, 'frontmatter `title`').not.toBe(path);
		const parent = guideParentPath(path);
		if (parent !== null) expect(pages.map((p) => p.path)).toContain(parent);
	});

	it('gives every heading of a page its own anchor', () => {
		for (const page of pages) {
			const ids = page.headings.map((h) => h.id);
			expect(new Set(ids).size, page.path).toBe(ids.length);
		}
	});

	it('lists the campaign quirks by campaign name', () => {
		const quirks = pages.find((p) => p.path === 'campaign-quirks')!;
		expect(quirks.headings.map((h) => h.id)).toContain('the-path-to-carcosa');
	});
});

describe('slugify', () => {
	it('keeps letters and digits joined by single hyphens', () => {
		expect(slugify('Instant navigation & offline readiness')).toBe(
			'instant-navigation-offline-readiness'
		);
		expect(slugify("It's a browser-based file editing tool")).toBe(
			'its-a-browser-based-file-editing-tool'
		);
		expect(slugify('The Dream-Quest')).toBe('the-dream-quest');
	});
});
