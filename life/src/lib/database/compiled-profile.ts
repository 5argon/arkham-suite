/**
 * The compiled profile (`.ahlifepro`): a profile payload with every English string that can be
 * re-derived from campaign-data dropped, leaving ids, numbers and user data. It is a public data
 * contract, so meaningful derived numbers belong in the payload as named fields rather than being
 * computed in components. `hydrateCompiledProfile` restores the dropped strings.
 */
import { stripPayload } from '$lib/profile/strip-payload';
import { DatabaseError } from './errors';
import type { ProfilePayload, ProfileSubject } from '$lib/profile/profile-types';
import type { CampaignScenarios } from '$lib/campaign/stats/scenario-stats';
import type { SlotValue } from '$lib/campaign/log-sheet/types';

/** Bumped on every breaking change to the file's shape; see compiled-profile-versions.md. */
export const COMPILED_PROFILE_VERSION = 2;

/** The oldest format whose blob shapes the current widgets read. */
const MIN_COMPILED_PROFILE_VERSION = 2;

/** Campaign log sheets by campaign id: slot id → what is written there. */
export type LogSheets = Record<string, Record<string, SlotValue>>;

function omit<T extends object, K extends keyof T>(obj: T, keys: readonly K[]): Omit<T, K> {
	const out = { ...obj };
	for (const k of keys) delete out[k];
	return out;
}

const withoutName = <T extends { name: string }>(r: T) => omit(r, ['name']);

const withoutScenarioNames = (c: CampaignScenarios) => ({
	...omit(c, ['name']),
	scenarios: c.scenarios.map((sc) => omit(sc, ['name']))
});

/** A profile body. Its log sheets are named by campaign id only: the sheets themselves are written
 *  once in the file, for every profile in it. */
export function stripCompiledProfile(payload: ProfilePayload) {
	const { logSheets, ...p } = payload;
	return {
		...p,
		logSheetIds: Object.keys(logSheets),
		achievements: {
			families: p.achievements.families.map((f) => ({
				...omit(f, ['name']),
				achievements: f.achievements.map((a) => ({
					...omit(a, ['title', 'text']),
					items: a.items?.map((it) => omit(it, ['label']))
				}))
			}))
		},
		clearGrid: p.clearGrid.map(withoutName),
		winLossRecord: p.winLossRecord.map(withoutName),
		endings: p.endings.map((e) => ({
			...omit(e, ['name']),
			endings: e.endings.map((x) => omit(x, ['text']))
		})),
		scenarios: p.scenarios.map(withoutScenarioNames),
		scenariosFromLog: p.scenariosFromLog.map(withoutScenarioNames),
		standaloneUsage: p.standaloneUsage.map((s) => ({
			...omit(s, ['name']),
			standalones: s.standalones.map(withoutName)
		})),
		standalones: p.standalones.map(withoutName),
		standaloneModeOnly: p.standaloneModeOnly.map(withoutName)
	};
}

export type CompiledProfile = ReturnType<typeof stripCompiledProfile>;

/** The file envelope. `subject` is repeated at the top so a viewer can show the header without
 *  parsing the whole profile. */
export interface CompiledProfileFile {
	kind: 'arkham-life-compiled-profile';
	version: number;
	/** ISO-8601. */
	compiledAt: string;
	subject: ProfileSubject;
	profile: CompiledProfile;
	/** A player's solo play view, when the profile keeps one: the same profile counting only their solo
	 *  plays. */
	solo?: CompiledProfile;
	/** With `solo`, when the profile counts true solo apart: the same profile counting only the
	 *  player's true solo plays (one deck). */
	trueSolo?: CompiledProfile;
	/** The profiles that go along with a player's, each a whole file of its own that has none. Only a
	 *  player's file has any, and never one of the same subject. */
	subProfiles?: CompiledProfileFile[];
	/** Every log sheet the file's profiles show, by campaign id, each written once however many of
	 *  them show it; each profile's `logSheetIds` picks its own. Only on the outer file. */
	logSheets?: LogSheets;
}

/** A subject's payload and, for a player who keeps one, their solo play view's. */
export interface CompiledPayloads {
	payload: ProfilePayload;
	solo?: ProfilePayload;
	trueSolo?: ProfilePayload;
}

const compiledBody = (p: ProfilePayload): CompiledProfile =>
	stripCompiledProfile(stripPayload(p, p.settings));

function envelope(
	{ payload, solo, trueSolo }: CompiledPayloads,
	compiledAt: string
): CompiledProfileFile {
	return {
		kind: 'arkham-life-compiled-profile',
		version: COMPILED_PROFILE_VERSION,
		compiledAt,
		subject: payload.subject,
		profile: compiledBody(payload),
		...(solo ? { solo: compiledBody(solo) } : {}),
		...(trueSolo ? { trueSolo: compiledBody(trueSolo) } : {})
	};
}

export function makeCompiledProfileFile(
	compiled: CompiledPayloads,
	compiledAt: string,
	subProfiles: CompiledPayloads[] = []
): CompiledProfileFile {
	// A campaign's sheet reads the same in every profile that shows it.
	const logSheets: LogSheets = {};
	for (const { payload, solo, trueSolo } of [compiled, ...subProfiles]) {
		for (const p of [payload, solo, trueSolo]) Object.assign(logSheets, p?.logSheets);
	}
	return {
		...envelope(compiled, compiledAt),
		...(subProfiles.length
			? { subProfiles: subProfiles.map((p) => envelope(p, compiledAt)) }
			: {}),
		...(Object.keys(logSheets).length ? { logSheets } : {})
	};
}

/** Validate the envelopes and versions; the profile bodies are trusted to match their version. A
 *  sub-profile loses any sub-profiles and log sheets of its own, and only the first of a subject
 *  stays. */
export function parseCompiledProfileFile(value: unknown): CompiledProfileFile {
	const { subProfiles, ...file } = parseEnvelope(value);
	if (typeof file.logSheets !== 'object' || file.logSheets === null) delete file.logSheets;
	const seen = new Set([file.subject.playerCode]);
	const subs = (Array.isArray(subProfiles) ? subProfiles : []).flatMap((nested) => {
		const { subProfiles: _, logSheets: __, ...sub } = parseEnvelope(nested);
		if (seen.has(sub.subject.playerCode)) return [];
		seen.add(sub.subject.playerCode);
		return [sub];
	});
	return subs.length ? { ...file, subProfiles: subs } : file;
}

function parseEnvelope(value: unknown): CompiledProfileFile {
	const file = value as Record<string, unknown> | null;
	if (
		typeof file !== 'object' ||
		file === null ||
		file.kind !== 'arkham-life-compiled-profile' ||
		typeof file.version !== 'number' ||
		typeof file.profile !== 'object' ||
		file.profile === null
	) {
		throw new DatabaseError('profile-unrecognized');
	}
	if (file.version > COMPILED_PROFILE_VERSION) {
		throw new DatabaseError('profile-newer', { found: file.version });
	}
	if (file.version < MIN_COMPILED_PROFILE_VERSION) {
		throw new DatabaseError('profile-too-old', { found: file.version });
	}
	if (typeof (file.subject as Partial<ProfileSubject> | undefined)?.playerCode !== 'string') {
		throw new DatabaseError('profile-unrecognized');
	}
	return value as CompiledProfileFile;
}
