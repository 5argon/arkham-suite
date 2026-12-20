/** For tests: a database with one player in it, the usual place a test starts from. */
import { addPlayer, createEmptyDatabase, type DatabaseDocument } from './document';

export function databaseWithPlayer(first: {
	name: string;
	iconCardCode?: string;
	playerCode?: string;
}): DatabaseDocument {
	const doc = createEmptyDatabase();
	addPlayer(doc, first);
	return doc;
}
