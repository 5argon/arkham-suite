/**
 * remark-doc-external-links — mdsvex remark plugin for the in-app docs system.
 *
 * A markdown link to another site (`[arkham.build](https://arkham.build)`) opens in a new tab, so
 * the reader keeps their place in the guide. Links within the site (`/guides/...`, `#section`) stay
 * in the tab.
 */

const EXTERNAL = /^https?:\/\//i;

export function remarkDocExternalLinks() {
	/** @param {any} tree mdast root */
	return (tree) => {
		/** @param {any} node */
		const visit = (node) => {
			if (!node || typeof node !== 'object') return;
			if (node.type === 'link' && typeof node.url === 'string' && EXTERNAL.test(node.url)) {
				node.data = node.data ?? {};
				node.data.hProperties = {
					...(node.data.hProperties ?? {}),
					target: '_blank',
					rel: 'noopener noreferrer'
				};
			}
			if (Array.isArray(node.children)) node.children.forEach(visit);
		};
		visit(tree);
	};
}
