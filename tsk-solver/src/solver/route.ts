/**
 * A plan's course on the map, node by node, for drawing. Each leg follows the path its travel was
 * counted by, on the map as open at that time.
 */

import { metadata } from '../data/load.js';
import { shortestPath } from '../graph/graph.js';
import { initialState } from '../graph/state.js';
import type { NodeId } from '../types.js';
import type { PlanTrajectory, SimStep } from './simulate.js';

export interface RouteLeg {
	/** Of the stop it arrives at, from 1. */
	order: number;
	from: NodeId;
	to: NodeId;
	/** An Expedited Ticket jump, drawn straight. */
	ticket: boolean;
	/** Both ends included. */
	hops: NodeId[];
}

export interface RouteStop {
	node: NodeId;
	/** From 1. A node stopped at twice appears twice. */
	order: number;
	/** Nothing is played here. */
	travelOnly: boolean;
	kind: SimStep['kind'];
}

export interface MapRoute {
	legs: RouteLeg[];
	stops: RouteStop[];
	/** Nodes passed but never stopped at. */
	passThrough: NodeId[];
	stopCount: number;
}

/** `untilStep` keeps only the first steps. */
export function mapRoute(trajectory: PlanTrajectory, untilStep?: number): MapRoute {
	const start = metadata().startLocation;
	const steps = untilStep === undefined ? trajectory.steps : trajectory.steps.slice(0, untilStep);

	const legs: RouteLeg[] = [];
	const stops: RouteStop[] = [];
	let prev: NodeId = start;
	// The map as it was before this step.
	let prevUnlocked = initialState().unlocked;

	steps.forEach((s, i) => {
		const order = i + 1;
		stops.push({ node: s.location, order, travelOnly: s.travelOnly, kind: s.kind });
		if (s.location !== prev) {
			const ticket = !!s.usedTicket;
			let hops: NodeId[];
			if (ticket) {
				hops = [prev, s.location];
			} else {
				const path = shortestPath(prevUnlocked, prev, s.location);
				// Out of reach, so drawn straight.
				hops = path.length > 0 ? path : [prev, s.location];
			}
			legs.push({ order, from: prev, to: s.location, ticket, hops });
		}
		prev = s.location;
		prevUnlocked = s.stateAfter.unlocked;
	});

	const stopNodes = new Set<NodeId>(stops.map((st) => st.node));
	const through = new Set<NodeId>();
	for (const leg of legs) {
		for (const n of leg.hops.slice(1, -1)) {
			if (n !== start && !stopNodes.has(n)) through.add(n);
		}
	}

	return { legs, stops, passThrough: [...through], stopCount: stops.length };
}
