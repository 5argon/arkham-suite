import { describe, expect, it } from 'vitest';
import { getCampaignLog } from '@5argon/arkham-campaign-data';
import {
	campaignToProductMap,
	EncounterSet,
	Ultimatum,
	type Campaign
} from '@5argon/arkham-kohaku';
import { latestTaboo } from '$lib/campaign/utils/taboo';
import {
	activeUltimatums,
	automaticOrthodoxy,
	isRefractionId,
	keptRefractions,
	ultimatumBoonOptions
} from './ultimatums-boons';
import { toRecordedState } from './recorded-state';

const ids = (list: { id: string }[]) => list.map((o) => o.id);

describe('Ultimatums and Boons a record can pick', () => {
	it('offers the general lists to every campaign, the mode-only ones marked', () => {
		const { ultimatums, boons, refractions } = ultimatumBoonOptions(['notz'], undefined, true);
		expect(ids(ultimatums)).toContain('ultimatum_of_agony');
		expect(ids(boons)).toContain('boon_of_nodens');
		const option = (id: string) => [...ultimatums, ...boons].find((o) => o.id === id);
		expect(option('ultimatum_of_baggage')?.epicCampaignModeOnly).toBe(true);
		expect(option('forbidden_boon_of_the_immortals')?.epicCampaignModeOnly).toBe(true);
		expect(option('ultimatum_of_agony')?.epicCampaignModeOnly).toBe(false);
		expect(option('ultimatum_of_finality')?.campaignModeOnly).toBe(true);
		expect(option('boon_of_persephone')?.campaignModeOnly).toBe(true);
		expect(option('boon_of_athena')?.campaignModeOnly).toBe(false);
		// Night of the Zealot has none of its own, and the general lists never hold one.
		expect(refractions).toEqual([]);
		expect(ids([...ultimatums, ...boons]).filter(isRefractionId)).toEqual([]);
	});

	it('gives every one its rule text', () => {
		const { ultimatums, boons, refractions } = ultimatumBoonOptions(
			['dwl', 'ptc', 'tfa', 'tic', 'eote', 'tdea', 'tsk', 'fhv', 'tdc', 'boa', 'cob'],
			undefined,
			true
		);
		const sets = new Set<string>(Object.values(EncounterSet));
		for (const o of [...ultimatums, ...boons, ...refractions]) {
			expect(o.text, o.id).not.toBe('');
			// The icon before a card number names a campaign or an encounter set that has an icon.
			for (const [, kind, id] of o.text.matchAll(/\[(campaign|set):([a-z0-9_]+)\]/g)) {
				if (kind === 'set') expect(sets.has(id), `${o.id} ${id}`).toBe(true);
				else expect(campaignToProductMap[id as Campaign], `${o.id} ${id}`).toBeDefined();
			}
			expect(o.text, o.id).not.toContain('(#');
		}
		expect(refractions.find((o) => o.id === 'boon_of_the_miners')?.text).toContain(
			'([set:fate_of_the_vale] 159)'
		);
		expect(refractions.find((o) => o.id === 'ultimatum_of_the_sleeper')?.text).toContain(
			'X[per_investigator]'
		);
	});

	it('offers the Epic Campaign Mode ones only to an Epic Campaign', () => {
		expect(ids(ultimatumBoonOptions(['notz']).ultimatums)).not.toContain('ultimatum_of_baggage');
		expect(ids(ultimatumBoonOptions(['notz']).boons)).not.toContain('boon_of_wisdom');
		expect(ids(ultimatumBoonOptions(['notz'], undefined, true).ultimatums)).toContain(
			'ultimatum_of_baggage'
		);
	});

	it("lists an Epic Campaign's Refractions by campaign, then the whole campaign's before each scenario's", () => {
		const { refractions } = ultimatumBoonOptions(['cob', 'ptc', 'fhv'], undefined, true);
		expect(ids(refractions)).toEqual([
			'ultimatum_of_bloodlust',
			'ultimatum_of_the_social_contract',
			'ultimatum_of_the_unspeakable_name',
			'ultimatum_of_the_brass_crown',
			'ultimatum_of_death',
			'ultimatum_of_the_man',
			'boon_of_the_dance',
			'boon_of_bliss',
			'boon_of_the_miners'
		]);
		expect(refractions.map((o) => o.kind)).toEqual([
			...Array(6).fill('ultimatum'),
			...Array(3).fill('boon')
		]);
		expect(refractions.find((o) => o.id === 'boon_of_the_dance')?.refraction).toEqual({
			campaign: 'fhv'
		});
		expect(refractions.find((o) => o.id === 'ultimatum_of_the_man')?.refraction?.encounterSet).toBe(
			'the_pallid_mask'
		);
	});

	it('offers a campaign all of its own, and a Return To campaign the ones of the campaign it revisits', () => {
		const cob = ids(ultimatumBoonOptions(['cob']).refractions);
		expect(cob).toEqual(['ultimatum_of_bloodlust', 'ultimatum_of_the_social_contract']);
		expect(ids(ultimatumBoonOptions(['rtptc']).refractions)).toContain('ultimatum_of_the_man');
		// A campaign and its Return To list each one once.
		expect(ids(ultimatumBoonOptions(['ptc', 'rtptc'], undefined, true).refractions)).toEqual(
			ids(ultimatumBoonOptions(['ptc']).refractions)
		);
	});

	it("offers a standalone its campaign's whole-campaign ones and its scenario's own", () => {
		expect(ids(ultimatumBoonOptions(['cob'], 'blood_money').refractions)).toEqual([
			'ultimatum_of_bloodlust',
			'ultimatum_of_the_social_contract'
		]);
		expect(ids(ultimatumBoonOptions(['cob'], 'friends_in_low_places').refractions)).toEqual([
			'ultimatum_of_bloodlust'
		]);
	});
});

describe('the Refractions kept', () => {
	it('drops one of a campaign no longer there, keeps the general ones, and orders the rest by campaign', () => {
		const picked = {
			ultimatums: ['ultimatum_of_the_man', 'ultimatum_of_agony', 'ultimatum_of_bloodlust'],
			boons: ['boon_of_athena', 'boon_of_the_dance']
		};
		expect(keptRefractions(picked, ['cob', 'ptc'])).toEqual({
			ultimatums: ['ultimatum_of_agony', 'ultimatum_of_bloodlust', 'ultimatum_of_the_man'],
			boons: ['boon_of_athena']
		});
		expect(keptRefractions({}, ['cob'])).toEqual({ ultimatums: undefined, boons: undefined });
	});
});

describe('the Ultimatums recorded on a play', () => {
	it('reach the achievement rules, so Line in the Sand counts them', () => {
		const log = getCampaignLog('cob')!;
		expect(toRecordedState(log, []).ultimatums).toBeUndefined();
		expect(toRecordedState(log, [], { ultimatums: [] }).ultimatums).toEqual([]);
		const three = ['ultimatum_of_agony', 'ultimatum_of_dread', 'ultimatum_of_bloodlust'];
		expect(toRecordedState(log, [], { ultimatums: three }).ultimatums).toEqual(three);
	});
});

describe('the Ultimatum of Orthodoxy counted by Compile Settings', () => {
	const tabooCard = latestTaboo().cards[0].code;
	const changed = new Set(latestTaboo().cards.map((c) => c.code));
	const plainCard = ['01088', '01087', '01086', '01089', '01093'].find((c) => !changed.has(c))!;
	const deck = (card: string, tabooId: number | null) => ({
		versions: [
			{ sequenceIndex: 0, ahdbJson: JSON.stringify({ slots: { [card]: 1 }, taboo_id: tabooId }) }
		]
	});
	const rule = (withoutTabooCards: boolean, mode: 'auto' | 'always' | 'explicit') => ({
		withoutTabooCards,
		mode
	});
	const record = (decks: ReturnType<typeof deck>[], ultimatums: string[] | undefined = []) => ({
		ultimatums,
		decks
	});

	it('counts it free when no deck has a card the taboo list changes', () => {
		const plain = record([deck(plainCard, null), deck(plainCard, null)]);
		expect(automaticOrthodoxy(plain, rule(true, 'explicit'))).toBe('noTabooCards');
		expect(activeUltimatums(plain, rule(true, 'explicit'))).toEqual([Ultimatum.Orthodoxy]);
		expect(automaticOrthodoxy(plain, rule(false, 'explicit'))).toBeNull();
		// A deck remembered without its list can't say.
		expect(
			automaticOrthodoxy(record([deck(plainCard, null), { versions: [] }]), rule(true, 'explicit'))
		).toBeNull();
	});

	it('else counts it when every deck was built with a taboo list, always, or only when picked', () => {
		const allTaboo = record([deck(tabooCard, 5), deck(plainCard, 8)]);
		const oneWithout = record([deck(tabooCard, 5), deck(tabooCard, null)]);
		expect(automaticOrthodoxy(allTaboo, rule(true, 'auto'))).toBe('tabooDecks');
		expect(automaticOrthodoxy(oneWithout, rule(true, 'auto'))).toBeNull();
		expect(automaticOrthodoxy(oneWithout, rule(true, 'always'))).toBe('always');
		expect(automaticOrthodoxy(allTaboo, rule(true, 'explicit'))).toBeNull();
	});

	it('adds nothing to a record that picked it', () => {
		const picked = record([deck(plainCard, null)], [Ultimatum.Orthodoxy]);
		expect(automaticOrthodoxy(picked, rule(true, 'always'))).toBeNull();
		expect(activeUltimatums(picked, rule(true, 'always'))).toEqual([Ultimatum.Orthodoxy]);
	});

	it('counts on top of what is picked, a record with nothing picked included', () => {
		const none = { decks: [deck(tabooCard, null)] };
		expect(activeUltimatums(none, rule(true, 'always'))).toEqual([Ultimatum.Orthodoxy]);
		expect(activeUltimatums(none, rule(true, 'explicit'))).toEqual([]);
		const two = record([deck(tabooCard, null)], ['ultimatum_of_agony', 'ultimatum_of_dread']);
		expect(activeUltimatums(two, rule(true, 'always'))).toEqual([
			'ultimatum_of_agony',
			'ultimatum_of_dread',
			Ultimatum.Orthodoxy
		]);
	});
});
