import { describe, expect, it } from 'vitest';
import { fieldsOf, tokenizeBuildQl } from '@5argon/arkham-life-ui/buildql';
import { DEFAULT_PROFILE_SETTINGS } from '$lib/campaign/profile/profile-settings';
import { WIDGET_CATALOGUE } from '$lib/campaign/profile/profile-widgets';
import { createEmptyDatabase } from '$lib/database/document';
import { buildSubjectPayload } from '$lib/database/profile-local';
import { ACCOUNT_SUBJECT } from '$lib/database/profile-cache';
import { WIDGET_RENDERERS } from '$lib/components/profile/_framework/widget-renderers';
import type { RenderContext } from '$lib/components/profile/_framework/widget-renderer';
import { allOf, allQueries, noneOf, oneOf } from './card-query';
import { hasTrait, levelBetween, typeWithTrait } from './card-filters';
import { CardType } from '@5argon/arkham-kohaku';

describe('card queries', () => {
	it('say lists and joins the way BuildQL reads them', () => {
		expect(oneOf('tr', ['Tactic'])).toBe('tr == "tactic"');
		expect(oneOf('tr', ['spell', 'insight'])).toBe('tr ?? ["spell", "insight"]');
		expect(noneOf('cls', ['guardian', 'neutral'])).toBe('cls !?? ["guardian", "neutral"]');
		expect(allQueries('a = 1 | b = 2', 'c = 3')).toBe('(a = 1 | b = 2) & c = 3');
		expect(allQueries('a = 1', undefined)).toBeUndefined();
		expect(typeWithTrait(CardType.Event, 'tactic').buildQl).toBe('t == "event" & tr == "tactic"');
		expect(levelBetween(1, 2).buildQl).toBe('lvl >= 1 & lvl <= 2');
		// One filter BuildQL can't say leaves the whole without a query.
		expect(allOf(hasTrait('ally'), () => true).buildQl).toBeUndefined();
	});

	it('of every widget use fields BuildQL has', () => {
		const doc = createEmptyDatabase({ name: 'x' });
		const payload = buildSubjectPayload(doc, ACCOUNT_SUBJECT);
		const searched: string[] = [];
		for (const def of WIDGET_CATALOGUE) {
			const search = WIDGET_RENDERERS[def.id]?.search;
			if (!search) continue;
			const c = {
				payload,
				def,
				slot: { id: def.id },
				family: null,
				classFilter: def.investigators ? null : 'guardian',
				stat: null,
				investigator: def.investigators?.[0] ?? null,
				ctx: DEFAULT_PROFILE_SETTINGS,
				blob: null,
				slice: (x: unknown) => x,
				pick: () => null
			} as unknown as RenderContext;
			const s = search(c);
			if (!s) continue;
			const tokens = tokenizeBuildQl([s.scope, s.query].filter(Boolean).join(' & '));
			expect(
				tokens.filter((t) => t.kind === 'other').map((t) => t.text),
				def.id
			).toEqual([]);
			expect(fieldsOf(tokens).length, def.id).toBeGreaterThan(0);
			searched.push(def.id);
		}
		expect(searched).toContain('regularTactic');
		expect(searched).toContain('weaponAssets');
		expect(searched).toContain('ritaEvade');
		expect(searched).toContain('fightEvents');
		expect(searched).toContain('agnesSpellEvents');
		expect(searched).toContain('playerCardUsage');
		expect(searched).toContain('secondaryClassUsage');
		expect(searched).toContain('rolandInsightEvents');
		expect(searched).toContain('fastEvents');
		expect(searched).not.toContain('harveyDraws');
		// A tag a text search would only roughly follow gets none.
		expect(searched).not.toContain('ritaEvadePayoff');
		expect(searched).not.toContain('evadePayoffCards');
	});
});
