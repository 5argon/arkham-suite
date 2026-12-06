import type { Component } from 'svelte';
import { baseLocale, getLocale } from '$lib/paraglide/runtime.js';

/**
 * The guide pages at /guides. Each folder under `src/lib/docs/guide/` with a `<locale>.md` is a page
 * at `/guides/<folder path>`, and a folder inside it is a page under it in the side tree. A page's
 * frontmatter gives its `title` (per locale) and `order` among its siblings (read from the base
 * locale). remark-doc-headings adds the `##`/`###` headings, each with an anchor id.
 */

export interface GuideHeading {
	depth: number;
	text: string;
	/** Anchor id on the page: `/guides/<path>#<id>`. */
	id: string;
}

export interface GuidePage {
	/** Folder path under `guide/`, e.g. `campaign-quirks`. */
	path: string;
	href: string;
	title: string;
	headings: GuideHeading[];
	Body: Component;
	children: GuidePage[];
}

interface GuideModule {
	default: Component;
	metadata?: { title?: string; order?: number; headings?: GuideHeading[] };
}

// Eager, so the side tree has every title and a page opens without a wait.
const modules = import.meta.glob('/src/lib/docs/guide/**/*.md', { eager: true }) as Record<
	string,
	GuideModule
>;

const PREFIX = '/src/lib/docs/guide/';

/** The folder path of the page a page sits under, or null at the top. */
export function guideParentPath(path: string): string | null {
	const at = path.lastIndexOf('/');
	return at < 0 ? null : path.slice(0, at);
}

function build(): GuidePage[] {
	const locale = getLocale();
	const paths = new Set(
		Object.keys(modules).map((key) => key.slice(PREFIX.length, key.lastIndexOf('/')))
	);

	const pages = new Map<string, GuidePage>();
	const order = new Map<string, number>();
	for (const path of paths) {
		const base = modules[`${PREFIX}${path}/${baseLocale}.md`];
		const mod = modules[`${PREFIX}${path}/${locale}.md`] ?? base;
		if (!mod) continue;
		pages.set(path, {
			path,
			href: `/guides/${path}`,
			title: mod.metadata?.title ?? path,
			headings: mod.metadata?.headings ?? [],
			Body: mod.default,
			children: []
		});
		order.set(path, base?.metadata?.order ?? Number.MAX_SAFE_INTEGER);
	}

	const roots: GuidePage[] = [];
	for (const page of pages.values()) {
		const parent = pages.get(guideParentPath(page.path) ?? '');
		(parent ? parent.children : roots).push(page);
	}
	const sort = (list: GuidePage[]) => {
		list.sort((a, b) => order.get(a.path)! - order.get(b.path)! || a.title.localeCompare(b.title));
		for (const p of list) sort(p.children);
	};
	sort(roots);
	return roots;
}

let tree: GuidePage[] | null = null;

/** The guide's pages as a tree, in order. Locale is read once (`setLocale` reloads the page). */
export function guideTree(): GuidePage[] {
	tree ??= build();
	return tree;
}

/** Every page in tree order, parents before their children. */
export function guidePages(): GuidePage[] {
	const out: GuidePage[] = [];
	const walk = (list: GuidePage[]) => {
		for (const p of list) {
			out.push(p);
			walk(p.children);
		}
	};
	walk(guideTree());
	return out;
}

export function findGuidePage(path: string): GuidePage | undefined {
	return guidePages().find((p) => p.path === path);
}
