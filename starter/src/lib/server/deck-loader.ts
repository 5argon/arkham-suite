import { error } from '@sveltejs/kit';
import { createCardResolver, loadAllTabooLists } from '$lib/server/card-data';
import { type Deck, linkedAhdbDeckToDeck, service, deck } from '@5argon/arkham-kohaku';
import { decompressDeckProtobuf } from '$lib/utility/deck-compress';

/** A deck out of its compressed protobuf form, as a QR code has it. Null when it can't be read. */
export async function loadDeckFromJson(
	json: string,
	fetch: typeof globalThis.fetch
): Promise<Deck | null> {
	try {
		const tabooLists = loadAllTabooLists();
		const cardResolver = await createCardResolver(fetch);
		const ahdbDeck = decompressDeckProtobuf(json);
		const linkedDeck = { deck: ahdbDeck };
		const loadedDeck = linkedAhdbDeckToDeck(linkedDeck, cardResolver, tabooLists);
		// compressedJson needs to be set for QR-loaded decks
		loadedDeck.compressedJson = deck.compressDeck(ahdbDeck);
		return loadedDeck;
	} catch (err) {
		console.error('Failed to decompress deck from json parameter:', err);
		return null;
	}
}

export async function loadDeckById(id: string, fetch: typeof globalThis.fetch): Promise<Deck> {
	const noCacheFetch = (input: string | URL | Request, init?: RequestInit) => {
		return fetch(input, { ...init, cache: 'no-store' });
	};

	try {
		const tabooLists = loadAllTabooLists();
		const cardResolver = await createCardResolver(fetch);
		const linkedDeck = await service.fetchDeckRecursive(noCacheFetch, id);
		const loadedDeck = linkedAhdbDeckToDeck(linkedDeck, cardResolver, tabooLists);
		return loadedDeck;
	} catch (err) {
		const message = err instanceof Error ? err.message : String(err);
		throw new Error(`Failed to load deck ${id}: ${message}`, { cause: err });
	}
}

/** For a page that shows the deck: one that can't be loaded is a page not found. */
export async function loadDeckOrNotFound(
	id: string,
	fetch: typeof globalThis.fetch
): Promise<Deck> {
	try {
		return await loadDeckById(id, fetch);
	} catch (err) {
		error(404, err instanceof Error ? err.message : String(err));
	}
}
