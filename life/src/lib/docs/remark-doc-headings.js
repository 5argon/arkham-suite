/**
 * remark-doc-headings — mdsvex remark plugin for the guide pages (`src/lib/docs/guide/**`).
 *
 * Every `##` and `###` gets an `id` made from its text and a `#` link to itself, so any section can
 * be linked to (`/guides/decks#detached-decks`). The headings also go into the page's `metadata`
 * (`metadata.headings`), which the guide's side tree lists under the open page.
 *
 * Other docs (widget notes, form help) show in modals, where a link that changes the URL hash
 * would be out of place, so they are left alone.
 */

const GUIDE_SEGMENT = 'src/lib/docs/guide/';

/**
 * An anchor id for a heading: lowercase letters and digits joined by single hyphens.
 * "Instant navigation & offline readiness" → "instant-navigation-offline-readiness".
 * @param {string} text
 */
export function slugify(text) {
	return text
		.normalize('NFKD')
		.replace(/[̀-ͯ]/g, '')
		.toLowerCase()
		.replace(/['’]/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
}

/**
 * Plain text of an mdast node.
 * @param {any} node
 * @returns {string}
 */
function textOf(node) {
	if (typeof node.value === 'string') return node.value;
	return Array.isArray(node.children) ? node.children.map(textOf).join('') : '';
}

/**
 * @param {{ path?: string, filename?: string, history?: string[] }} file
 * @returns {string}
 */
function filePathOf(file) {
	return (file?.path ?? file?.filename ?? file?.history?.[0] ?? '').replace(/\\/g, '/');
}

export function remarkDocHeadings() {
	/**
	 * @param {any} tree mdast root
	 * @param {any} file
	 */
	return (tree, file) => {
		if (!filePathOf(file).includes(GUIDE_SEGMENT)) return;

		/** @type {{ depth: number, text: string, id: string }[]} */
		const headings = [];
		/** @type {Map<string, number>} */
		const used = new Map();

		for (const node of tree.children ?? []) {
			if (node.type !== 'heading' || node.depth < 2 || node.depth > 3) continue;
			const text = textOf(node).trim();
			const base = slugify(text) || 'section';
			const seen = used.get(base) ?? 0;
			used.set(base, seen + 1);
			const id = seen ? `${base}-${seen + 1}` : base;

			node.data = { ...node.data, hProperties: { ...node.data?.hProperties, id } };
			node.children.push({
				type: 'link',
				url: `#${id}`,
				data: { hProperties: { class: 'doc-anchor', 'aria-hidden': 'true', tabindex: '-1' } },
				children: [{ type: 'text', value: '#' }]
			});
			headings.push({ depth: node.depth, text, id });
		}

		file.data.fm = { ...file.data.fm, headings };
	};
}

export default remarkDocHeadings;
