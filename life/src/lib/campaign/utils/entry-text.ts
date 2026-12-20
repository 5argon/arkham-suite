/**
 * Display helpers for campaign-data text (log entries, achievements, choice labels). The English
 * entries are lowercase so they splice into a sentence; standalone display capitalizes them at
 * render time.
 */
import * as m from '$lib/paraglide/messages.js';

/** A no-op when the text starts with markup (`[skull]…`) rather than a letter. */
export function capitalizeFirst(text: string): string {
	return text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
}

/** `[[Trait]]` and `[[card]]` links as their plain name. */
export function unwrapLinks(t: string): string {
	return t.replace(/\[\[([^\]]+)\]\]/g, '$1');
}

const collapse = (t: string) => t.replace(/\s+/g, ' ').trim();

/** Text for `parseArkhamMarkup` to draw: drops HTML emphasis and unwraps `[[card]]` links, but keeps
 *  the `[token]` glyph markers. An unfilled `#name#` pick reads as "an investigator", lowercase like
 *  the entries, so it fits at the start of a line (capitalized there) and inside one. */
export function cleanGlyphText(t: string): string {
	return collapse(
		unwrapLinks(t.replace(/<\/?[ib]>/g, '')).replace(/#name#/g, m.shared_entry_name_placeholder())
	);
}

/** Plain text of a log entry: drops HTML emphasis and `[token]` glyphs, unwraps `[[card]]` links. */
export function cleanEntryText(t: string): string {
	return collapse(cleanGlyphText(t).replace(/\[[a-z_]+\]/g, ''));
}
