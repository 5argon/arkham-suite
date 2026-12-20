import * as messages from '../paraglide/messages.js';
import type { Locale, LocalizedString } from '../types.js';

type MessageFn = (inputs?: Record<string, unknown>, options?: { locale?: Locale }) => string;
const messageTable = messages as unknown as Record<string, MessageFn>;

export function resolveLocalized(ls: LocalizedString, locale: Locale = 'en'): string {
	const fn = messageTable[ls.id];
	if (typeof fn !== 'function') return ls.id;
	return String(fn(ls.params, { locale }));
}
