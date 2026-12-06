/**
 * Viewing someone's profile, with or without a database of one's own.
 *
 * - An opened file (`/p/external/<uid>/…`): kept in this browser (`viewer-storage.ts`) until it is
 *   unloaded, one at a time. Opening another replaces it.
 * - A hosted file (`/p/gd/<id>/…`, `/p/dr/<id>/…`): downloaded once per page load and kept in
 *   memory only, so every visit shows what its owner hosts now.
 *
 * Neither touches the database.
 */
import { parseCompiledProfileFile, type CompiledProfileFile } from '$lib/database/compiled-profile';
import { ensureDatabaseLoaded } from '$lib/database/bootstrap';
import { databaseStore } from '$lib/database/database.svelte';
import { errorMessage } from '$lib/database/error-message';
import { readDataFile } from '$lib/database/file-format';
import { hydrateCompiledProfile } from '$lib/database/hydrate-compiled-profile';
import type { ProfilePayload, ProfileSubject } from '$lib/profile/profile-types';
import type { ProfileScope } from '$lib/profile/profile-scope';
import { downloadHostedProfile } from './download';
import type { HostedSource } from './hosted-source';
import { clearOpenedFile, readOpenedFile, writeOpenedFile } from './viewer-storage';

export type HostedState =
	| { status: 'downloading' }
	| { status: 'ready'; file: CompiledProfileFile }
	| { status: 'error'; error: string };

const hostedKey = (s: HostedSource): string => `${s.service}/${s.id}`;

class Viewer {
	/** The opened file, once storage has been read. */
	file = $state.raw<CompiledProfileFile | null>(null);
	/** Whether storage has been read. */
	restored = $state(false);
	/** Hosted files of this page load, by `<service>/<id>`. */
	hosted = $state.raw<Record<string, HostedState>>({});

	#restoring: Promise<void> | null = null;
	#downloads = new Map<string, Promise<CompiledProfileFile>>();
	/** Hydrated payloads of each file, by sub-profile uid (`''` for the file's own). */
	#hydrated = new WeakMap<CompiledProfileFile, Map<string, ProfilePayload | null>>();

	/** Read the opened file from storage, once. */
	restore(): Promise<void> {
		this.#restoring ??= (async () => {
			try {
				this.file = await readOpenedFile();
			} catch (e) {
				console.error('The opened profile could not be read from this browser', e);
			}
			this.restored = true;
		})();
		return this.#restoring;
	}

	/** Open a picked `.ahlifepro` and keep it, replacing the one kept before. Throws a message for
	 *  the visitor. */
	async openFile(picked: File): Promise<CompiledProfileFile> {
		let file: CompiledProfileFile;
		try {
			file = parseCompiledProfileFile(await readDataFile(picked));
		} catch (e) {
			throw new Error(errorMessage(e), { cause: e });
		}
		await this.restore();
		this.file = file;
		try {
			await writeOpenedFile(file);
		} catch (e) {
			// It still shows until the page is reloaded.
			console.error('The opened profile could not be kept in this browser', e);
		}
		return file;
	}

	/** Forget the opened file. */
	async unload(): Promise<void> {
		this.file = null;
		await clearOpenedFile();
	}

	hostedState(source: HostedSource): HostedState | undefined {
		return this.hosted[hostedKey(source)];
	}

	/**
	 * Download a hosted file, or reuse this page load's download unless `fresh`. Throws a message for
	 * the visitor.
	 */
	downloadHosted(source: HostedSource, fresh = false): Promise<CompiledProfileFile> {
		const key = hostedKey(source);
		const pending = this.#downloads.get(key);
		if (pending && (!fresh || this.hosted[key]?.status === 'downloading')) return pending;

		this.hosted = { ...this.hosted, [key]: { status: 'downloading' } };
		const download = downloadHostedProfile(source).then(
			(file) => {
				this.hosted = { ...this.hosted, [key]: { status: 'ready', file } };
				// A bookmark of this link takes the name and portrait it shows now.
				void ensureDatabaseLoaded().then(() => databaseStore.relabelBookmark(source, file.subject));
				return file;
			},
			(e: unknown) => {
				const error = errorMessage(e);
				this.hosted = { ...this.hosted, [key]: { status: 'error', error } };
				this.#downloads.delete(key);
				throw new Error(error, { cause: e });
			}
		);
		this.#downloads.set(key, download);
		return download;
	}

	/** The file shown under `/p/<scope>/<main>`, if it is open. */
	fileOf(scope: ProfileScope, main: string): CompiledProfileFile | null {
		if (scope === 'external') return this.file?.subject.uid === main ? this.file : null;
		if (scope === 'private') return null;
		const state = this.hosted[hostedKey({ service: scope, id: main })];
		return state?.status === 'ready' ? state.file : null;
	}

	/** Who a file is about, then its sub-profiles. */
	subjects(file: CompiledProfileFile | null): ProfileSubject[] {
		return file ? [file.subject, ...(file.subProfiles ?? []).map((s) => s.subject)] : [];
	}

	/**
	 * The payload of a file or one of its sub-profiles, hydrated once. Null when that sub-profile is
	 * not in it or it fails to hydrate. Writes no reactive state, so it is safe from a `$derived`.
	 */
	payload(file: CompiledProfileFile, sub: string | null): ProfilePayload | null {
		const part =
			sub === null || sub === file.subject.uid
				? file
				: file.subProfiles?.find((s) => s.subject.uid === sub);
		if (!part) return null;
		let cache = this.#hydrated.get(file);
		if (!cache) this.#hydrated.set(file, (cache = new Map()));
		const key = sub ?? '';
		if (!cache.has(key)) {
			let payload: ProfilePayload | null = null;
			try {
				payload = hydrateCompiledProfile(part);
			} catch (e) {
				console.error(`Profile ${part.subject.uid} could not be hydrated`, e);
			}
			cache.set(key, payload);
		}
		return cache.get(key) ?? null;
	}
}

export const viewer = new Viewer();
