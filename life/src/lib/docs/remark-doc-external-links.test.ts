import { describe, expect, it } from 'vitest';
import { remarkDocExternalLinks } from './remark-doc-external-links.js';

const link = (url: string) => ({ type: 'link', url, children: [{ type: 'text', value: url }] });

describe('remarkDocExternalLinks', () => {
	it('opens links to other sites in a new tab and leaves the site’s own alone', () => {
		const out = link('https://arkham.build');
		const own = link('/guides/concepts');
		const hash = link('#purposes');
		remarkDocExternalLinks()({
			type: 'root',
			children: [{ type: 'paragraph', children: [out, own, hash] }]
		});
		expect(out).toMatchObject({
			data: { hProperties: { target: '_blank', rel: 'noopener noreferrer' } }
		});
		expect(own).not.toHaveProperty('data');
		expect(hash).not.toHaveProperty('data');
	});
});
