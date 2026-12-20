import DOMPurify from 'dompurify';
import { marked } from 'marked';
import type { CardResolver } from '@5argon/arkham-kohaku';
import { getCardColorClass } from './coloring.js';
import { expandTimingDirectives, stripTimingDirectives } from '../game/timing.js';

export {
	parseTiming,
	splitTimingDiagrams,
	timingDirectiveProblems,
	type TimingSegment,
	type TimingSpec
} from '../game/timing.js';

/**
 * Fix invalid markdown from valentin1331 template (spacing around center tags)
 */
export function cleanArkhamdbMarkdown(content: string): string {
	let cleaned = content.replaceAll(
		/\*\*\s<center>(.*?)<\/center>\s\*\*/g,
		'**<center>$1</center>**'
	);

	cleaned = cleaned.replaceAll(/<br\s*\/?>\s*<br\s*\/?>/gi, '\n\n');

	return cleaned;
}

/**
 * Process markdown into HTML with colored card links
 */
export function markdownToHtml(markdown: string, cardResolver?: CardResolver): string {
	return DOMPurify.sanitize(markdownToTrustedHtml(markdown, cardResolver), {
		ADD_ATTR: ['data-card-code']
	});
}

export interface MarkdownOptions {
	/**
	 * Where a card link goes when clicked, for cards with a page of their own. The rest open the card
	 * magnified in place.
	 */
	cardHref?: (code: string) => string | undefined;
}

/**
 * Process markdown into HTML without sanitizing it, which needs a DOM. Only for markdown this site
 * wrote itself, so a page can have it ready when it is built.
 */
export function markdownToTrustedHtml(
	markdown: string,
	cardResolver?: CardResolver,
	options: MarkdownOptions = {}
): string {
	let cleanedMarkdown = expandTimingDirectives(cleanArkhamdbMarkdown(markdown));

	cleanedMarkdown = cleanedMarkdown.replace(
		/\[([^\]]+)\]\(\/card\/(\w+)\)/g,
		(match, cardName, cardCode) => {
			const href = options.cardHref?.(cardCode);
			const tag = href === undefined ? 'span' : 'a';
			const hrefAttribute = href === undefined ? '' : ` href="${href}"`;
			if (cardResolver) {
				try {
					const card = cardResolver.resolve(cardCode);
					if (card.cardClass) {
						const colorClass = getCardColorClass(card);
						return `<${tag} class="card-link ${colorClass}" data-card-code="${cardCode}"${hrefAttribute}>${cardName}</${tag}>`;
					}
				} catch {
					// If card not found, just return the name
				}
			}
			return `<${tag} class="card-link" data-card-code="${cardCode}"${hrefAttribute}>${cardName}</${tag}>`;
		}
	);

	marked.setOptions({
		breaks: false,
		gfm: true,
		async: false
	});

	return marked.parse(cleanedMarkdown) as string;
}

/**
 * Convert markdown to plain text for preview (strips HTML and markdown formatting)
 */
export function markdownToPlainText(markdown: string): string {
	const cleaned = stripTimingDirectives(cleanArkhamdbMarkdown(markdown));

	marked.setOptions({
		breaks: false,
		gfm: true,
		async: false
	});

	const html = marked.parse(cleaned) as string;

	const stripped = html.replace(/<[^>]*>/g, '');

	const decoded = stripped
		.replace(/&amp;/g, '&')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&#39;/g, "'")
		.replace(/&nbsp;/g, ' ')
		.replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
		.replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));

	return decoded.replace(/\s+/g, ' ').trim();
}
