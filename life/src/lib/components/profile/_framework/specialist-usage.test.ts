import { describe, expect, it } from 'vitest';
import { WIDGET_BY_ID } from '$lib/campaign/profile/profile-widgets';
import { addDeck, createCampaign } from '$lib/database/document';
import { ACCOUNT_SUBJECT } from '$lib/database/profile-cache';
import { buildSubjectPayload } from '$lib/database/profile-local';
import { WIDGET_RENDERERS } from './widget-renderers';
import type { RenderContext } from './widget-renderer';
import { databaseWithPlayer } from '$lib/database/test-database';

/** Rex Murphy's parallel front is Reporter and Cursed, so it takes more Specialists than his own. */
const REX = '02002';
const PARALLEL_FRONT = '90078';
const ON_THEIR_HEELS = '11120';

function litOn(widgetId: string, payload: ReturnType<typeof buildSubjectPayload>): string[] {
	const def = WIDGET_BY_ID[widgetId];
	const c = {
		payload,
		def,
		slot: { id: widgetId },
		family: null,
		classFilter: null,
		stat: null,
		investigator: REX,
		ctx: {},
		blob: null,
		slice: (x: unknown) => x,
		pick: () => null
	} as unknown as RenderContext;
	const { items } = WIDGET_RENDERERS[widgetId].props(c) as {
		items: { card: { code: string }; iconCount?: number }[];
	};
	return items.filter((i) => (i.iconCount ?? 0) > 0).map((i) => i.card.code);
}

describe('Specialist usage', () => {
	it("counts a parallel front deck on the regular front's Specialists it can take too", () => {
		const doc = databaseWithPlayer({ name: 'Anna' });
		const campaign = createCampaign(doc, { campaignCode: 'notz', title: 'C' })!;
		addDeck(doc, campaign.id, {
			ownerCode: doc.players[0].playerCode,
			investigator: {
				investigatorCode: REX,
				alternateFrontCode: PARALLEL_FRONT,
				alternateBackCode: null,
				factionSelected: null,
				faction1: null,
				faction2: null,
				optionSelected: null,
				deckSizeSelected: null
			},
			versions: [{ sequenceIndex: 0, ahdbJson: JSON.stringify({ slots: { [ON_THEIR_HEELS]: 1 } }) }]
		});
		const payload = buildSubjectPayload(doc, ACCOUNT_SUBJECT);
		expect(litOn('parallelSpecialists', payload)).toEqual([ON_THEIR_HEELS]);
		expect(litOn('investigatorSpecialists', payload)).toEqual([ON_THEIR_HEELS]);
	});
});
