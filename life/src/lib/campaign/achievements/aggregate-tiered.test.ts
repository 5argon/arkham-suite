import { describe, expect, it } from 'vitest';
import type { RecordedCampaignState } from '@5argon/arkham-campaign-data';
import { aggregateOfficialTiered, needsUntrackedTier } from './achievement-aggregate';
import { achievementsFor, getCampaignLog } from '@5argon/arkham-campaign-data';
import type { CampaignRecord } from '../records/campaign-record';

function rec(campaignCode: string, recorded: RecordedCampaignState): CampaignRecord {
	return { campaignCode, recorded, manual: new Set() };
}

describe('aggregateOfficialTiered', () => {
	it('tracks earn-count and the difficulty tiers an inferred achievement was earned at', () => {
		const map = aggregateOfficialTiered([
			rec('notz', {
				difficulty: 'standard',
				recordedLogs: new Set(['campaign_notes.lita_finds_others'])
			}),
			rec('notz', {
				difficulty: 'hard',
				recordedLogs: new Set(['campaign_notes.lita_finds_others'])
			})
		]);
		const notz = map.get('notz');
		expect(notz).toBeDefined();
		const earned = notz!.filter((a) => a.earned);
		expect(earned.length).toBeGreaterThan(0); // at least dont_trust_her (infer log lita_finds_others)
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
			recordedLogs: new Set(['mementos.worn_crucific', 'campaign_notes.sided_with_the_coven'])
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
		const play = (notes: string[], investigators: string[] = []): CampaignRecord => ({
			...rec('fhv', {
				difficulty: 'standard',
				recordedLogs: new Set(notes.map((n) => (n.includes('.') ? n : `campaign_notes.${n}`)))
			}),
			investigators
		});

		it('Captivating Scream: a won campaign with Patrice Hathaway', () => {
			expect(earned('captivating_scream', [play(['the_vale_burned'], ['06005'])])).toBe(true);
			expect(earned('captivating_scream', [play(['the_vale_burned'], ['01001'])])).toBe(false);
			expect(
				earned('captivating_scream', [play(['became_the_true_feast_of_hemlock_vale'], ['06005'])])
			).toBe(false);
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

	it('Waterfront Wet Work needs every difficulty, so leaving out Easy or Expert hides it', () => {
		const def = achievementsFor(getCampaignLog('cob')!).find(
			(a) => a.def.id === 'waterfront_wet_work'
		)!.def;
		expect(needsUntrackedTier(def, ['easy', 'standard', 'hard', 'expert'])).toBe(false);
		expect(needsUntrackedTier(def, ['standard', 'hard', 'expert'])).toBe(true);
		expect(needsUntrackedTier(def, ['easy', 'standard', 'hard'])).toBe(true);
	});
});
