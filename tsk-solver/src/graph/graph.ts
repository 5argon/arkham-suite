/**
 * Travel on the map.
 * Stopping at a `locked` or `secret` node needs it unlocked. Travelling through a `locked` node
 * doesn't, only a `secret` one blocks the way. London, the start, is always open.
 */

import { getLocation, locationIds, metadata } from '../data/load.js';
import type { NodeId } from '../types.js';

/** Can't be stopped at until unlocked. */
let _lockable: ReadonlySet<NodeId> | null = null;
export function lockableNodes(): ReadonlySet<NodeId> {
	if (!_lockable) {
		const start = metadata().startLocation;
		const set = new Set<NodeId>();
		for (const id of locationIds()) {
			const mt = getLocation(id).markerType;
			if ((mt === 'locked' || mt === 'secret') && id !== start) set.add(id);
		}
		_lockable = set;
	}
	return _lockable;
}

/** Can't be travelled through until unlocked. */
let _transitBlocked: ReadonlySet<NodeId> | null = null;
function transitBlockedNodes(): ReadonlySet<NodeId> {
	if (!_transitBlocked) {
		const start = metadata().startLocation;
		const set = new Set<NodeId>();
		for (const id of locationIds()) if (getLocation(id).markerType === 'secret' && id !== start) set.add(id);
		_transitBlocked = set;
	}
	return _transitBlocked;
}

export function isNodeUnlocked(node: NodeId, unlocked: ReadonlySet<NodeId>): boolean {
	if (node === metadata().startLocation) return true;
	if (!lockableNodes().has(node)) return true;
	return unlocked.has(node);
}

export function isPassable(node: NodeId, unlocked: ReadonlySet<NodeId>): boolean {
	if (node === metadata().startLocation) return true;
	if (!transitBlockedNodes().has(node)) return true;
	return unlocked.has(node);
}

/** The secret nodes that are open, which is all that distances depend on. */
function unlockSignature(unlocked: ReadonlySet<NodeId>): string {
	const present: string[] = [];
	for (const n of transitBlockedNodes()) if (unlocked.has(n)) present.push(n);
	present.sort();
	return present.join('|');
}

const bfsMemo = new Map<string, Map<NodeId, Map<NodeId, number>>>();

function unlockedNodeSet(unlocked: ReadonlySet<NodeId>): Set<NodeId> {
	const set = new Set<NodeId>();
	for (const id of locationIds()) if (isPassable(id, unlocked)) set.add(id);
	return set;
}

/** Hops to every node that can be reached. */
export function reachableFrom(unlocked: ReadonlySet<NodeId>, from: NodeId): ReadonlyMap<NodeId, number> {
	const sig = unlockSignature(unlocked);
	let bySource = bfsMemo.get(sig);
	if (!bySource) {
		bySource = new Map();
		bfsMemo.set(sig, bySource);
	}
	const cached = bySource.get(from);
	if (cached) return cached;

	const unlockedSet = unlockedNodeSet(unlocked);
	const dist = new Map<NodeId, number>();
	if (!unlockedSet.has(from)) {
		bySource.set(from, dist);
		return dist;
	}
	dist.set(from, 0);
	const queue: NodeId[] = [from];
	let head = 0;
	while (head < queue.length) {
		const cur = queue[head++]!;
		const d = dist.get(cur)!;
		const neighbors = [...getLocation(cur).connections].sort();
		for (const next of neighbors) {
			if (!unlockedSet.has(next)) continue;
			if (dist.has(next)) continue;
			dist.set(next, d + 1);
			queue.push(next);
		}
	}
	bySource.set(from, dist);
	return dist;
}

/** Hops, Infinity when out of reach. */
export function distance(unlocked: ReadonlySet<NodeId>, from: NodeId, to: NodeId): number {
	const d = reachableFrom(unlocked, from).get(to);
	return d === undefined ? Infinity : d;
}

/** Every node on the way, both ends included. Empty when out of reach. */
export function shortestPath(unlocked: ReadonlySet<NodeId>, from: NodeId, to: NodeId): NodeId[] {
	if (from === to) return [from];
	const unlockedSet = unlockedNodeSet(unlocked);
	if (!unlockedSet.has(from) || !unlockedSet.has(to)) return [];
	const parent = new Map<NodeId, NodeId>();
	const seen = new Set<NodeId>([from]);
	const queue: NodeId[] = [from];
	let head = 0;
	while (head < queue.length) {
		const cur = queue[head++]!;
		if (cur === to) break;
		for (const next of [...getLocation(cur).connections].sort()) {
			if (!unlockedSet.has(next) || seen.has(next)) continue;
			seen.add(next);
			parent.set(next, cur);
			queue.push(next);
		}
	}
	if (!seen.has(to)) return [];
	const path: NodeId[] = [to];
	let n: NodeId | undefined = to;
	while (n !== undefined && n !== from) {
		n = parent.get(n);
		if (n !== undefined) path.push(n);
	}
	return path.reverse();
}

/** For tests. */
export function _resetGraphMemo(): void {
	bfsMemo.clear();
	_lockable = null;
	_transitBlocked = null;
}
