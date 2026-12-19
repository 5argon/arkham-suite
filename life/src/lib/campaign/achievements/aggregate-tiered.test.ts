import { describe, expect, it } from 'vitest';
import type { RecordedCampaignState } from '@5argon/arkham-campaign-data';
import { aggregateOfficialTiered, needsUntrackedTier, trackedItems } from './achievement-aggregate';
import { achievementsFor, getCampaignLog } from '@5argon/arkham-campaign-data';
import type { CampaignRecord } from '../records/campaign-record';
import { manualTickKey } from '../records/recorded-state';

function rec(campaignCode: string, recorded: RecordedCampaignState): CampaignRecord {
	return { campaignCode, recorded, manual: new Set() };
}

describe('aggregateOfficialTiered', () => {
	it('tracks earn-count and the difficulty tiers an inferred achievement was earned at', () => {
		const map = aggregateOfficialTiered([
			rec('notz', {
				difficulty: 'standard',
				recordedLogs: new Set(['campaign_notes.lita_finds_others']),
				storyCards: new Set(),
				deckCards: new Set()
			}),
			rec('notz', {
				difficulty: 'hard',
				recordedLogs: new Set(['campaign_notes.lita_finds_others']),
				storyCards: new Set(),
				deckCards: new Set()
			})
		]);
		const notz = map.get('notz');
		expect(notz).toBeDefined();
		const earned = notz!.filter((a) => a.earned);
		expect(earned.length).toBeGreaterThan(0); // at least dont_trust_her (implied by lita_finds_others)
		for (const a of earned) {
			expect(a.earnCount).toBe(2);
			expect(a.earnedDifficulties).toEqual(['standard', 'hard']); // easiest first, deduped
		}
	});

	it('a manual tick records its single play tier with count 1', () => {
		const probe = aggregateOfficialTiered([rec('notz', { recordedLogs: new Set() })]);
		const manual = probe.get('notz')!.find((a) => !a.def.infer && !a.def.itemInfer);
		expect(manual).toBeDefined();
		const id = manual!.def.id;

		const map = aggregateOfficialTiered([
			{
				campaignCode: 'notz',
				recorded: { difficulty: 'expert', recordedLogs: new Set() },
				manual: new Set([id])
			}
		]);
		const a = map.get('notz')!.find((x) => x.def.id === id)!;
		expect(a.earned).toBe(true);
		expect(a.earnCount).toBe(1);
		expect(a.earnedDifficulties).toEqual(['expert']);
	});

	it('counts a Return-to play toward its base campaign when merging', () => {
		const rt = rec('rttcu', {
			difficulty: 'standard',
			recordedLogs: new Set([
				'mementos.worn_crucific',
				'campaign_notes.coven_of_keziah_holds_the_world_in_its_grasp'
			])
		});
		const apart = aggregateOfficialTiered([rt]);
		expect(apart.get('tcu')?.find((a) => a.def.id === 'member_these')?.items?.worn_crucifix).toBe(
			undefined
		);
		const merged = aggregateOfficialTiered([rt], [], true);
		const tcu = merged.get('tcu')!;
		expect(merged.has('rttcu')).toBe(false);
		const memberThese = tcu.find((a) => a.def.id === 'member_these')!;
		expect(memberThese.items?.worn_crucifix).toBe(true);
		// The Return-to list is the longer one, and its own achievements join the base's.
		expect(memberThese.def.items).toContain('bloody_tree_carvings');
		expect(tcu.find((a) => a.def.id === 'immortality_sounds_nice')?.earned).toBe(true);
	});

	describe('Unshattered (every ending across plays)', () => {
		const ENDINGS = [
			'investigators_sacrificed_themselves_for_the_vale',
			'the_vale_was_saved',
			'the_vale_burned',
			'dr_marquez_sacrificed_herself_for_the_vale',
			'barely_survived',
			'became_the_true_feast_of_hemlock_vale'
		];
		const play = (ending: string, difficulty: string, finishDate: number): CampaignRecord => ({
			...rec('fhv', { difficulty, recordedLogs: new Set([`campaign_notes.${ending}`]) }),
			finishDate
		});
		const unshattered = (records: CampaignRecord[]) =>
			aggregateOfficialTiered(records)
				.get('fhv')!
				.find((a) => a.def.id === 'unshattered')!;

		it('is earned once the plays together reach every ending, by the play that completes them', () => {
			const a = unshattered(
				ENDINGS.map((e, i) => play(e, i === ENDINGS.length - 1 ? 'hard' : 'standard', i))
			);
			expect(a.earned).toBe(true);
			expect(a.earnCount).toBe(1);
			expect(a.earnedDifficulties).toEqual(['hard']);
		});

		it('is not earned with an ending missing', () => {
			expect(unshattered(ENDINGS.slice(1).map((e, i) => play(e, 'standard', i))).earned).toBe(
				false
			);
		});
	});

	describe('FHV achievements worked out by the app', () => {
		const earned = (id: string, records: CampaignRecord[]) =>
			aggregateOfficialTiered(records)
				.get('fhv')!
				.find((a) => a.def.id === id)!.earned;
		const play = (notes: string[]): CampaignRecord =>
			rec('fhv', {
				difficulty: 'standard',
				recordedLogs: new Set(notes.map((n) => (n.includes('.') ? n : `campaign_notes.${n}`)))
			});

		it('Captivating Scream: a won campaign with Patrice Hathaway left in it, or a tick', () => {
			const scream = (won: boolean, investigators: string[], manual: string[] = []) =>
				earned('captivating_scream', [
					{ ...rec('fhv', { won, investigators: new Set(investigators) }), manual: new Set(manual) }
				]);
			expect(scream(true, ['06005', '01001'])).toBe(true);
			expect(scream(true, ['01001'])).toBe(false);
			expect(scream(false, ['06005'])).toBe(false);
			expect(scream(true, ['01001'], ['captivating_scream'])).toBe(true);
		});

		it('Dancing Queen: a dance shared with 4 different residents, Helen included', () => {
			const dances = (who: string[]) =>
				play(who.map((v) => (v === 'helen' ? 'helen_shared_a_dance' : `${v}.${v}_shared_a_dance`)));
			expect(earned('dancing_queen', [dances(['leah', 'simeon', 'theo', 'helen'])])).toBe(true);
			expect(earned('dancing_queen', [dances(['leah', 'simeon', 'theo'])])).toBe(false);
		});

		it('Colour Outside the Lines: an ending with neither night scenario played', () => {
			expect(earned('colour_outside_the_lines', [play(['the_vale_burned'])])).toBe(true);
			expect(
				earned('colour_outside_the_lines', [play(['the_vale_burned', 'captives_were_saved'])])
			).toBe(false);
			expect(
				earned('colour_outside_the_lines', [
					play(['the_vale_burned', 'areas_surveyed.western_woods'])
				])
			).toBe(false);
			// Not finished: nothing skipped yet.
			expect(earned('colour_outside_the_lines', [play([])])).toBe(false);
		});
	});

	describe('Obligations (a list ticked across plays)', () => {
		const TASKS = [
			'walk_in_faith',
			'toe_the_line',
			'good_money',
			'prove_your_worth',
			'dreams_of_destruction',
			'do_no_harm',
			'no_place_like_home',
			'plumb_the_depths'
		];
		const play = (tasks: string[], finishDate: number, ended = true): CampaignRecord => ({
			...rec('tdc', {
				difficulty: 'standard',
				recordedLogs: new Set([
					...tasks.map((t) => `campaign_notes.${t}_succeed`),
					...(ended ? ['campaign_notes.cthulhu_was_banished'] : [])
				])
			}),
			finishDate
		});
		const obligations = (records: CampaignRecord[]) =>
			aggregateOfficialTiered(records)
				.get('tdc')!
				.find((a) => a.def.id === 'obligations')!;

		it('ticks each task completed in a finished play and is earned once all 8 are ticked', () => {
			const half = obligations([play(TASKS.slice(0, 4), 1)]);
			expect(half.earned).toBe(false);
			expect(Object.values(half.items!).filter(Boolean)).toHaveLength(4);
			const all = obligations([play(TASKS.slice(0, 4), 1), play(TASKS.slice(4), 2)]);
			expect(all.earned).toBe(true);
			expect(all.earnCount).toBe(1);
		});

		it('ticks nothing for a play that never finished the campaign', () => {
			const a = obligations([play(TASKS.slice(0, 4), 1, false)]);
			expect(Object.values(a.items!).some(Boolean)).toBe(false);
		});
	});

	it('Waterfront Wet Work keeps the difficulties tracked, and stays', () => {
		const def = achievementsFor(getCampaignLog('cob')!).find(
			(a) => a.def.id === 'waterfront_wet_work'
		)!.def;
		expect(needsUntrackedTier(def, ['standard', 'hard'])).toBe(false);
		expect(trackedItems(def, ['easy', 'standard', 'hard', 'expert'])).toBeNull();
		expect(trackedItems(def, ['standard', 'hard', 'expert'])).toEqual([
			'standard',
			'hard',
			'expert'
		]);
		expect(trackedItems(def, ['standard', 'hard'])).toEqual(['standard', 'hard']);
	});
});

describe('Return To achievements', () => {
	it('each is either shared with its original campaign or only in the Return To box', async () => {
		const { RT_PAIRS } = await import('../records/campaign-family');
		for (const { base, rt } of RT_PAIRS) {
			for (const a of getCampaignLog(rt)!.db.achievements)
				expect(`${rt}.${a.id}: ${Boolean(a.shared)} ${Boolean(a.returnToOnly)}`).toBe(
					`${rt}.${a.id}: ${!a.returnToOnly} ${!a.shared}`
				);
			expect(getCampaignLog(base)!.db.achievements.filter((a) => a.returnToOnly)).toEqual([]);
		}
	});
});

describe('achievements that need a card', () => {
	it('name player cards the card data knows', async () => {
		const { cardByCode, playerCards } = await import('$lib/card-data');
		const { availableCampaignLogCodes } = await import('@5argon/arkham-campaign-data');
		const player = new Set(playerCards().map((c) => c.code));
		const named: string[] = [];
		for (const code of availableCampaignLogCodes())
			for (const a of getCampaignLog(code)!.db.achievements)
				for (const card of a.needsCards ?? []) {
					expect(cardByCode(card), `${code}.${a.id} ${card}`).toBeDefined();
					expect(player.has(card), `${code}.${a.id} ${card} is a player card`).toBe(true);
					if (!a.from) named.push(`${a.id} ${cardByCode(card)!.name}`);
				}
		expect(named.sort()).toEqual([
			'barkham Duke',
			'barkham Sled Dog',
			'barkham Zeal',
			'captivating_scream Patrice Hathaway',
			'eureka Strange Solution',
			'its_part_of_my_backstory Daniela Reyes',
			'its_part_of_my_backstory Miguel de la Cruz',
			'kind_of_a_hat_on_a_hat Backpack',
			'pinch_hitter Baseball Bat',
			'sorry_im_all_out_of_dog_puns British Bull Dog',
			'sorry_im_all_out_of_dog_puns Guard Dog',
			'sorry_im_all_out_of_dog_puns Hunting Dog',
			'sorry_im_all_out_of_dog_puns Police Dog',
			'sorry_im_all_out_of_dog_puns Sled Dog',
			'they_arent_getting_away_with_this "Ashcan" Pete',
			'they_arent_getting_away_with_this Duke'
		]);
	});
});

describe('a manual achievement the log proves', () => {
	it("counts He's Got a Point from the Yithian ending, without a tick", () => {
		const earned = (logs: string[]) => {
			const tfa = aggregateOfficialTiered([
				rec('tfa', { difficulty: 'standard', recordedLogs: new Set(logs) })
			]).get('tfa')!;
			return ['hes_got_a_point', 'valusia_sounds_great'].map(
				(id) => tfa.find((a) => a.def.id === id)!.earned
			);
		};
		expect(earned(['campaign_notes.investigators_saved_yithians'])).toEqual([true, false]);
		expect(earned(['campaign_notes.investigators_saved_serpents'])).toEqual([false, true]);
		expect(earned(['campaign_notes.mended_tear_in_time'])).toEqual([false, false]);
	});

	it("counts Don't Trust Her from Lita finding others only when no box or deck holds her", () => {
		const dontTrustHer = (state: RecordedCampaignState) =>
			aggregateOfficialTiered([
				rec('notz', { recordedLogs: new Set(['campaign_notes.lita_finds_others']), ...state })
			])
				.get('notz')!
				.find((a) => a.def.id === 'dont_trust_her')!.earned;
		expect(dontTrustHer({ storyCards: new Set(), deckCards: new Set() })).toBe(true);
		expect(dontTrustHer({ storyCards: new Set(['01117']), deckCards: new Set() })).toBe(false);
		expect(dontTrustHer({ storyCards: new Set(), deckCards: new Set(['01117']) })).toBe(false);
		// Without the boxes known, the note alone proves nothing.
		expect(dontTrustHer({})).toBe(false);
	});
});

describe('achievements a deck or the log proves', () => {
	const earnedIn = (code: string, id: string, state: RecordedCampaignState) =>
		aggregateOfficialTiered([rec(code, { difficulty: 'standard', ...state })])
			.get(code)!
			.find((a) => a.def.id === id)!.earned;

	it('counts a story card in an Earned Story Assets/Weaknesses box, and nothing without the boxes', () => {
		expect(earnedIn('cob', 'trophy_collector', { storyCards: new Set(['13030']) })).toBe(true);
		expect(earnedIn('cob', 'trophy_collector', { storyCards: new Set() })).toBe(false);
		expect(earnedIn('cob', 'trophy_collector', { deckCards: new Set(['13030']) })).toBe(false);
		expect(earnedIn('cob', 'filing_paperwork', { storyCards: new Set(['13067']) })).toBe(true);
	});

	it('counts And All I Got Were These Bloody Fangs from the Extra answer or the box', () => {
		const fangs = (state: RecordedCampaignState) => earnedIn('cob', 'and_all_i_got', state);
		const blight = new Set(['13118']);
		expect(
			fangs({ scenarioChoiceValues: { 'blood_money.check_chosen_of_zburamoarte': 'yes' } })
		).toBe(true);
		expect(fangs({ scenarioResolutions: { blood_money: 'R2' }, storyCards: blight })).toBe(true);
		expect(
			fangs({ scenarioResolutions: { blood_money: 'no_resolution' }, storyCards: blight })
		).toBe(false);
		expect(fangs({ scenarioResolutions: { blood_money: 'R1' }, storyCards: new Set() })).toBe(
			false
		);
	});

	it("ticks It's Part of My Backstory for each investigator who completed the campaign", () => {
		const STOPPED = 'campaign_notes.stopped_the_children_of_blood';
		const FAILED = 'campaign_notes.failed_to_stop_the_children_of_blood';
		const play = (investigators: string[], note?: string, manual: string[] = []) => ({
			...rec('cob', {
				recordedLogs: new Set(note ? [note] : []),
				investigators: new Set(investigators)
			}),
			manual: new Set(manual)
		});
		const backstory = (...plays: CampaignRecord[]) => {
			const a = aggregateOfficialTiered(plays)
				.get('cob')!
				.find((x) => x.def.id === 'its_part_of_my_backstory')!;
			return [a.items!.daniela, a.items!.Miguel, a.earned];
		};
		// Either Daniela counts, and losing the finale still completes the campaign.
		expect(backstory(play(['12001'], STOPPED))).toEqual([true, false, false]);
		expect(backstory(play(['08001'], FAILED))).toEqual([true, false, false]);
		expect(backstory(play(['12001', '60551'], STOPPED))).toEqual([true, true, true]);
		expect(backstory(play(['12001'], STOPPED), play(['60551'], FAILED))).toEqual([
			true,
			true,
			true
		]);
		// Not completed, or nobody left of the two; a tick by hand still counts.
		expect(backstory(play(['12001', '60551']))).toEqual([false, false, false]);
		expect(backstory(play(['01001'], STOPPED))).toEqual([false, false, false]);
		expect(
			backstory(play(['12001'], STOPPED, [manualTickKey('its_part_of_my_backstory', 'Miguel')]))
		).toEqual([true, true, true]);
	});

	it('counts an upgrade held by a deck, and nothing without the decks', () => {
		expect(earnedIn('dwl', 'eureka', { deckCards: new Set(['02263']) })).toBe(true);
		expect(earnedIn('dwl', 'eureka', {})).toBe(false);
	});

	it('counts Watch Them Unravel from the four act decks of Threads of Fate', () => {
		const all = [
			'rescued_alejandro',
			'found_missing_relic',
			'forged_bond_with_ichtaca',
			'recruited_help_of_another_expedition'
		].map((k) => `campaign_notes.${k}`);
		expect(earnedIn('rttfa', 'watch_them_unravel', { recordedLogs: new Set(all) })).toBe(true);
		expect(
			earnedIn('rttfa', 'watch_them_unravel', { recordedLogs: new Set(all.slice(0, 3)) })
		).toBe(false);
	});
});

describe('The Circle Undone: the Lodge or the coven winning', () => {
	const earned = (code: string, id: string, logs: string[]) =>
		aggregateOfficialTiered([rec(code, { difficulty: 'standard', recordedLogs: new Set(logs) })])
			.get(code)!
			.find((a) => a.def.id === id)!.earned;

	it('counts New World Order only from the ending where the Lodge wins the campaign', () => {
		expect(earned('tcu', 'new_world_order', ['campaign_notes.sided_with_the_lodge'])).toBe(false);
		expect(
			earned('tcu', 'new_world_order', [
				'campaign_notes.true_work_of_silver_twilight_lodge_has_begun'
			])
		).toBe(true);
	});

	it('counts Immortality Sounds Nice only from the ending where the coven wins the campaign', () => {
		expect(
			earned('rttcu', 'immortality_sounds_nice', ['campaign_notes.sided_with_the_coven'])
		).toBe(false);
		expect(
			earned('rttcu', 'immortality_sounds_nice', [
				'campaign_notes.coven_of_keziah_holds_the_world_in_its_grasp'
			])
		).toBe(true);
	});
});

describe("'Member These? (mementos ticked across plays)", () => {
	const MEMENTOS = [
		'mesmerizing_flute',
		'ritual_components',
		'scrap_of_torn_shadow',
		'strange_incantation',
		'gilmans_journal',
		'keziahs_formulae',
		'worn_crucific',
		'wisp_of_spectral_mist',
		'corn_husk_doll',
		'bloody_tree_carvings'
	].map((id) => `mementos.${id}`);
	const play = (logs: string[]) =>
		rec('rttcu', { difficulty: 'standard', recordedLogs: new Set(logs) });
	const memberThese = (records: CampaignRecord[]) =>
		aggregateOfficialTiered(records)
			.get('rttcu')!
			.find((a) => a.def.id === 'member_these')!;

	it('is earned once the plays between them discovered every memento', () => {
		expect(memberThese([play(MEMENTOS.slice(0, 5))]).earned).toBe(false);
		expect(memberThese([play(MEMENTOS.slice(0, 5)), play(MEMENTOS.slice(5))]).earned).toBe(true);
	});

	it('Case Closed too, from each missing person alive in some play', () => {
		const caseClosed = (records: CampaignRecord[]) =>
			aggregateOfficialTiered(records)
				.get('rttcu')!
				.find((a) => a.def.id === 'case_closed')!.earned;
		expect(caseClosed([play(['05048.alive', '05046.alive'])])).toBe(false);
		expect(
			caseClosed([play(['05048.alive', '05046.alive']), play(['05049.alive', '05047.alive'])])
		).toBe(true);
	});
});

describe('achievements tracked across campaigns', () => {
	it('are these, by their own campaign', async () => {
		const { availableCampaignLogCodes } = await import('@5argon/arkham-campaign-data');
		const across = availableCampaignLogCodes().flatMap((code) =>
			getCampaignLog(code)!
				.db.achievements.filter((a) => a.acrossCampaigns && !a.from)
				.map((a) => `${code}.${a.id}`)
		);
		expect(across.sort()).toEqual([
			'cob.its_part_of_my_backstory',
			'cob.waterfront_wet_work',
			'eoe.there_and_back_again',
			'fhv.best_friends_forever',
			'fhv.unshattered',
			'rtdwl.gangs_all_here',
			'rtptc.first_steps',
			'rttcu.case_closed',
			'rttcu.member_these',
			'tdc.obligations',
			'tdc.powers_combined',
			'tic.wake_up',
			'tskc.heart'
		]);
	});
});

describe('“I’m Just Here for the Local Cuisine” prerequisite', () => {
	it('warns on a tick when Buenos Aires, Havana or a Marrakesh café never happened', async () => {
		const { checkPrerequisite } = await import('@5argon/arkham-campaign-data');
		const def = getCampaignLog('tskc')!.db.achievements.find((a) => a.id === 'cuisine')!;
		const visited = [
			'campaign_notes.have_not_seen_the_last_of_la_chica_roja',
			'campaign_notes.desi_is_in_your_debt',
			'campaign_notes.amaranth_has_left_the_coterie'
		];
		expect(checkPrerequisite(def, { recordedLogs: new Set(visited) })).toBe('ok');
		// No Dancing Mad, or Dead Heat skipped to R5 (it records nothing).
		expect(checkPrerequisite(def, { recordedLogs: new Set([visited[0], visited[2]]) })).toBe(
			'warn'
		);
		expect(checkPrerequisite(def, { recordedLogs: new Set([visited[0], visited[1]]) })).toBe(
			'warn'
		);
	});
});

describe('Season Two', () => {
	const earned = (state: RecordedCampaignState) =>
		aggregateOfficialTiered([rec('tdc', state)])
			.get('tdc')!
			.find((a) => a.def.id === 'season_two')!.earned;
	const four = new Set(['notz', 'dwl', 'ptc', 'tfa']);

	it('counts a Hard or Expert play of four investigators from four earlier campaigns', () => {
		expect(earned({ difficulty: 'hard', partySize: 4, investigatorCampaigns: four })).toBe(true);
		expect(earned({ difficulty: 'standard', partySize: 4, investigatorCampaigns: four })).toBe(
			false
		);
		expect(earned({ difficulty: 'expert', partySize: 3, investigatorCampaigns: four })).toBe(false);
		expect(
			earned({ difficulty: 'hard', partySize: 4, investigatorCampaigns: new Set(['notz', 'dwl']) })
		).toBe(false);
	});
});

describe('win, supplies and artifacts', () => {
	const earned = (code: string, id: string, state: RecordedCampaignState) =>
		aggregateOfficialTiered([rec(code, { recordedLogs: new Set(), ...state })])
			.get(code)!
			.find((a) => a.def.id === id)!.earned;

	it('needs the campaign won for a "Win the campaign" achievement', () => {
		expect(earned('tic', 'expertise', { difficulty: 'expert', won: true })).toBe(true);
		expect(earned('tic', 'expertise', { difficulty: 'expert', won: false })).toBe(false);
		expect(earned('tic', 'expertise', { difficulty: 'expert' })).toBe(false);
	});

	it('Who Needs Any of This Junk?: no supply bought by anyone, the earned ones aside', () => {
		const supplies = (...ids: string[]) => ({ supplies: new Set(ids) });
		expect(earned('rttfa', 'who_needs_any_of_this_junk', { won: true })).toBe(true);
		expect(
			earned('rttfa', 'who_needs_any_of_this_junk', {
				won: true,
				recordedSectionItems: supplies('01004.sticky_goop', '04001.key_of_eztli')
			})
		).toBe(true);
		expect(
			earned('rttfa', 'who_needs_any_of_this_junk', {
				won: true,
				recordedSectionItems: supplies('04003.rope')
			})
		).toBe(false);
		expect(earned('rttfa', 'who_needs_any_of_this_junk', { won: false })).toBe(false);
	});

	it("Empty Handed: back from R'lyeh with no artifact but the Horror in Clay, crossed off or not", () => {
		const artifacts = (...ids: string[]) => ({ artifacts_earned: new Set(ids) });
		const back = { scenarioResolutions: { the_doom_of_arkham_part_1: 'R1' } };
		expect(earned('tdc', 'empty_handed', back)).toBe(true);
		expect(
			earned('tdc', 'empty_handed', { ...back, recordedSectionItems: artifacts('clah_horror') })
		).toBe(true);
		expect(
			earned('tdc', 'empty_handed', { ...back, recordedSectionItems: artifacts('shard') })
		).toBe(false);
		// Not back from R'lyeh yet.
		expect(earned('tdc', 'empty_handed', { scenarioResolutions: {} })).toBe(false);
	});

	it('We Have an Understanding is ticked by hand, warning when damage is left on the Harbinger', async () => {
		const { checkPrerequisite } = await import('@5argon/arkham-campaign-data');
		const def = getCampaignLog('rttfa')!.db.achievements.find(
			(a) => a.id === 'we_have_an_understanding'
		)!;
		expect(def.infer).toBeUndefined();
		const at = (n: number) => ({ logCounts: { 'campaign_notes.harbinger_alive': n } });
		expect(checkPrerequisite(def, at(0))).toBe('ok');
		expect(checkPrerequisite(def, at(3))).toBe('warn');
	});
});
