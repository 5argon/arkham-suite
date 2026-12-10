/** A record's photo from this browser's database, ready to show. */
import { databaseStore } from '$lib/database/database.svelte';
import { showPhoto, type ShownPhoto } from './photo-store';

export const recordPhoto = (id: string): Promise<ShownPhoto | null> =>
	showPhoto(id, (x) => databaseStore.photo(x));
