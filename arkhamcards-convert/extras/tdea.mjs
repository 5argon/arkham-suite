/**
 * The Dream-Quest (The Dream-Eaters A) Extra choices ArkhamCards records somewhere other than a
 * choose-one step. See lib/extras.mjs for the context each function receives.
 */

const REGIONS = new Set(['oriab', 'minar', 'forbidden_lands', 'timeless_realm']);

/** The Search for Kadath's regions in the order the play sailed to them: each region's setup branch
 *  writes its hidden entry when the investigators travel there. */
function route({ replay }) {
	const hidden = replay.log.sections?.hidden?.entries ?? [];
	return hidden.map((e) => e.id).filter((id) => REGIONS.has(id));
}

const leg = (n) => (ctx) => route(ctx)[n - 1];

export const choices = {
	'the_search_for_kadath.route_1': leg(1),
	'the_search_for_kadath.route_2': leg(2),
	'the_search_for_kadath.route_3': leg(3),
	'the_search_for_kadath.route_4': leg(4)
};
