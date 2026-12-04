import { parseArkhamMarkup } from '@5argon/arkham-life-ui';

/** Simple emphasis tags the campaign text uses, let through after escaping. */
const EMPHASIS = /&lt;(\/?)(b|i|em|strong)&gt;/g;

/**
 * `parseArkhamMarkup` for text that may come from a loaded profile file: everything is escaped
 * first, then only `<b>`, `<i>`, `<em>` and `<strong>` are restored, so a crafted file cannot
 * inject HTML into `{@html}`.
 */
export function safeMarkup(text: string): string {
	const escaped = String(text)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(EMPHASIS, '<$1$2>');
	return parseArkhamMarkup(escaped);
}
