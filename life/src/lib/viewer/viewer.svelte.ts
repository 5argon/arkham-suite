/**
 * Viewing someone's profile, with or without a database of one's own.
 *
 * - An opened file (`/p/opened/<player code>/…`): kept in memory only, one at a time. Opening another
 *   replaces it, and a reload means opening it again.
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
import type { SoloView } from '$lib/profile/play-mode';
import type { ProfilePayload, ProfileSubject } from '$lib/profile/profile-types';
import type { ProfileScope } from '$lib/profile/profile-scope';
import { downloadHostedProfile } from './download';
import type { HostedSource } from './hosted-source';

export type HostedState =
	| { status: 'downloading' }
	| { status: 'ready'; file: CompiledProfileFile }
	| { status: 'error'; error: string };

const hostedKey = (s: HostedSource): string => `${s.service}/${s.id}`;

class Viewer {
	/** The opened file of this page load. */
	file = $state.raw<CompiledProfileFile | null>(null);
	/** Hosted files of this page load, by `<service>/<id>`. */
	hosted = $state.raw<Record<string, HostedState>>({});

	#downloads = new Map<string, Promise<CompiledProfileFile>>();
	/** Hydrated payloads of each file, by sub-profile player code (`''` for the file's own). */
	#hydrated = new WeakMap<CompiledProfileFile, Map<string, ProfilePayload | null>>();

	/** A hosted file is on its way. */
	get downloading(): boolean {
		return Object.values(this.hosted).some((state) => state.status === 'downloading');
	}

	/** Open a picked `.ahlifepro`, replacing the one opened before. Throws a message for the
	 *  visitor. */
	async openFile(picked: File): Promise<CompiledProfileFile> {
		let file: CompiledProfileFile;
		try {
			file = parseCompiledProfileFile(await readDataFile(picked));
		} catch (e) {
			throw new Error(errorMessage(e), { cause: e });
		}
		this.file = file;
		return file;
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
		if (scope === 'opened') return this.file?.subject.playerCode === main ? this.file : null;
		if (scope === 'private') return null;
		const state = this.hosted[hostedKey({ service: scope, id: main })];
		return state?.status === 'ready' ? state.file : null;
	}

	/** Who a file is about, then its sub-profiles. */
	subjects(file: CompiledProfileFile | null): ProfileSubject[] {
		return file ? [file.subject, ...(file.subProfiles ?? []).map((s) => s.subject)] : [];
	}

	/** Whether a file carries a view (the solo play view, or its true solo plays alone) of its subject
	 *  or of one of its sub-profiles. */
	hasSolo(file: CompiledProfileFile, playerCode: string, view: SoloView = 'solo'): boolean {
		return !!partOf(file, playerCode)?.[view];
	}

	/**
	 * The payload of a file or one of its sub-profiles (or the solo play view of either), hydrated once. Null when that sub-profile is
	 * not in it or it fails to hydrate. Writes no reactive state, so it is safe from a `$derived`.
	 */
	payload(
		file: CompiledProfileFile,
		sub: string | null,
		view: SoloView | null = null
	): ProfilePayload | null {
		const part = partOf(file, sub);
		const body = part && (view ? part[view] : part.profile);
		if (!part || !body) return null;
		let cache = this.#hydrated.get(file);
		if (!cache) this.#hydrated.set(file, (cache = new Map()));
		const key = `${sub ?? ''}-${view ?? ''}`;
		if (!cache.has(key)) {
			let payload: ProfilePayload | null = null;
			try {
				payload = hydrateCompiledProfile({ ...part, profile: body }, file.logSheets);
			} catch (e) {
				console.error(`Profile ${part.subject.playerCode} could not be hydrated`, e);
			}
			cache.set(key, payload);
		}
		return cache.get(key) ?? null;
	}
}

/** A file itself (`sub` null or its own subject) or one of its sub-profiles. */
function partOf(file: CompiledProfileFile, sub: string | null): CompiledProfileFile | undefined {
	return sub === null || sub === file.subject.playerCode
		? file
		: file.subProfiles?.find((s) => s.subject.playerCode === sub);
}

export const viewer = new Viewer();
