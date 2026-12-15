/** An MLA seat's deck as the deck viewer shows it. */
import type { AhdbDeck, Deck } from '@5argon/arkham-kohaku';
import type { MajorLeagueArkhamDeck } from '$lib/campaign/mla/major-league-arkham';
import { cardByCode, createCardResolver, loadAllTabooLists } from '$lib/card-data';
import { buildDeckFromVersions } from '$lib/components/archive/edit/deck-records';

const NO_DATE = '1970-01-01T00:00:00Z';

/**
 * Named by its investigator when it has no name of its own. Its id is neither an ArkhamDB nor an
 * arkham.build one, so the viewer offers no link out.
 */
export function mlaViewerDeck(investigator: string, deck: MajorLeagueArkhamDeck): Deck | null {
	const investigatorName = cardByCode(investigator)?.name ?? investigator;
	const ahdb: AhdbDeck = {
		id: 'mla-deck',
		name: deck.name ?? investigatorName,
		// A kept deck has no dates, and the viewer shows none.
		date_creation: NO_DATE,
		date_update: NO_DATE,
		description_md: deck.description,
		user_id: null,
		investigator_code: investigator,
		investigator_name: investigatorName,
		slots: deck.slots,
		sideSlots: deck.sideSlots,
		ignoreDeckLimitSlots: deck.ignoreDeckLimitSlots,
		version: '1.0',
		xp: null,
		xp_spent: null,
		xp_adjustment: null,
		exile_string: null,
		taboo_id: deck.tabooId,
		meta: deck.meta,
		tags: '',
		previous_deck: null,
		next_deck: null
	};
	return buildDeckFromVersions(
		[{ sequenceIndex: 0, ahdbJson: JSON.stringify(ahdb) }],
		createCardResolver(),
		loadAllTabooLists()
	);
}
