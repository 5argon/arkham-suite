import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { guideParentPath, guidePages } from './guide-tree';
import { slugify } from './remark-doc-headings.js';

describe('guide pages', () => {
	const pages = guidePages(true);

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

/** Every `/guides/<path>` and `/guides/<path>#<section>` written in the source and the docs. */
function guideLinks(): { file: string; link: string }[] {
	const root = new URL('../../', import.meta.url).pathname; // src/
	const out: { file: string; link: string }[] = [];
	const walk = (dir: string) => {
		for (const entry of readdirSync(dir, { withFileTypes: true })) {
			const at = join(dir, entry.name);
			if (entry.isDirectory()) {
				if (entry.name !== 'paraglide') walk(at);
			} else if (/\.(svelte|ts|md)$/.test(entry.name) && !entry.name.endsWith('.test.ts')) {
				for (const hit of readFileSync(at, 'utf8').matchAll(/\/guides\/[a-z0-9/#-]+/g))
					out.push({ file: at.slice(root.length), link: hit[0] });
			}
		}
	};
	walk(root);
	return out;
}

describe('links into the guide', () => {
	const pages = guidePages(true);
	const links = guideLinks();

	it('finds the help links', () => {
		expect(links.some((l) => l.link.includes('#'))).toBe(true);
	});

	it.each(links.map((l) => [l.file, l.link]))('%s: %s opens a page and section', (_, link) => {
		const [path, section] = link.slice('/guides/'.length).replace(/\/$/, '').split('#');
		const page = pages.find((p) => p.path === path);
		expect(page, 'no such guide page').toBeDefined();
		if (section) expect(page!.headings.map((h) => h.id)).toContain(section);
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
