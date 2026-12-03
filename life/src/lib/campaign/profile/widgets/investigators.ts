/** Widgets of some investigators' pages, shown below the ones every investigator's page has. */
import { CardClass, type CardCode } from '@5argon/arkham-kohaku';
import * as m from '$lib/paraglide/messages.js';
import { investigatorWidgets, type InvestigatorWidgetModule } from '../widget-def';

/** The investigators with a secondary class (`secondaryClasses`). */
export const SECONDARY_CLASS_INVESTIGATORS = [
	'01001', // Roland Banks
	'01002', // Daisy Walker
	'01003', // "Skids" O'Toole
	'01004', // Agnes Baker
	'01005', // Wendy Adams
	'03002', // Minh Thi Phan
	'03003', // Sefina Rousseau
	'03005', // William Yorick
	'04001', // Leo Anderson
	'05001', // Carolyn Fern
	'05002', // Joe Diamond
	'05003', // Preston Fairmont
	'05004', // Diana Stanley
	'06001', // Tommy Muldoon
	'06002', // Mandy Thompson
	'06003', // Tony Morgan
	'06004', // Luke Robinson
	'06005', // Patrice Hathaway
	'07001', // Sister Mary
	'07003', // Trish Scarborough
	'07004', // Dexter Drake
	'08001', // Daniela Reyes
	'08004', // Norman Withers
	'08007', // Monterey Jack
	'08010', // Lily Chen
	'08016', // Bob Jenkins
	'09001', // Carson Sinclair
	'09004', // Vincent Lee
	'09015', // Darrell Simmons
	'11004', // Lucius Galloway
	'11014', // Gloria Goldberg
	'12001', // Daniela Reyes (Chapter 2)
	'12004', // Joe Diamond (Chapter 2)
	'12007', // Trish Scarborough (Chapter 2)
	'12010', // Dexter Drake (Chapter 2)
	'12013' // Isabelle Barnes
];

/** The investigators whose regular back lets in a few level 0 cards of other classes. */
export const SPLASH_INVESTIGATORS = [
	'02001', // Zoey Samaras
	'02002', // Rex Murphy
	'02003', // Jenny Barnes
	'02004', // Jim Culver
	'02005', // "Ashcan" Pete
	'04003', // Finn Edwards
	'05006', // Marie Lambeau
	'08001', // Daniela Reyes
	'08004', // Norman Withers
	'08007', // Monterey Jack
	'08010', // Lily Chen
	'08016', // Bob Jenkins
	'11001', // Marion Tavares
	'11007', // Agatha Crane (Seeker)
	'11008', // Agatha Crane (Mystic)
	'11017' // George Barnaby
];

/** The splash allowances of the parallel backs. */
export const PARALLEL_BACK_SPLASHES: {
	id: string;
	classes: CardClass[];
	investigators: CardCode[];
}[] = [
	// Daisy Walker
	{
		id: 'parallelGuardianMysticSplash',
		classes: [CardClass.Guardian, CardClass.Mystic],
		investigators: ['01002']
	},
	// Zoey Samaras
	{ id: 'parallelMysticSplash', classes: [CardClass.Mystic], investigators: ['02001'] },
	// Rex Murphy
	{ id: 'parallelRogueSplash', classes: [CardClass.Rogue], investigators: ['02002'] },
	// Jim Culver
	{ id: 'parallelSurvivorSplash', classes: [CardClass.Survivor], investigators: ['02004'] },
	// "Ashcan" Pete
	{ id: 'parallelGuardianSplash', classes: [CardClass.Guardian], investigators: ['02005'] },
	// Monterey Jack
	{ id: 'parallelSeekerSplash', classes: [CardClass.Seeker], investigators: ['08007'] }
];

/** The traits the parallel backs let cards in by, and the cards that seal chaos tokens. */
export const PARALLEL_BACK_TRAITS: { id: string; trait: string; investigators: CardCode[] }[] = [
	// Daisy Walker
	{ id: 'parallelTome', trait: 'tome', investigators: ['01002'] },
	// Roland Banks
	{ id: 'parallelInsight', trait: 'insight', investigators: ['01001'] },
	// Roland Banks, "Ashcan" Pete
	{ id: 'parallelTactic', trait: 'tactic', investigators: ['01001', '02005'] },
	// "Ashcan" Pete
	{ id: 'parallelImprovised', trait: 'improvised', investigators: ['02005'] },
	// "Skids" O'Toole, Rex Murphy
	{ id: 'parallelGambit', trait: 'gambit', investigators: ['01003', '02002'] },
	// "Skids" O'Toole
	{ id: 'parallelFortune', trait: 'fortune', investigators: ['01003'] },
	// Agnes Baker, Jim Culver
	{ id: 'parallelSpell', trait: 'spell', investigators: ['01004', '02004'] },
	// Agnes Baker
	{ id: 'parallelOccult', trait: 'occult', investigators: ['01004'] },
	// Wendy Adams, Zoey Samaras, Father Mateo
	{ id: 'parallelBlessed', trait: 'blessed', investigators: ['01005', '02001', '04004'] },
	// Wendy Adams, Rex Murphy, Jim Culver
	{ id: 'parallelCursed', trait: 'cursed', investigators: ['01005', '02002', '02004'] },
	// Zoey Samaras, Monterey Jack
	{ id: 'parallelCharm', trait: 'charm', investigators: ['02001', '08007'] },
	// Monterey Jack
	{ id: 'parallelRelic', trait: 'relic', investigators: ['08007'] },
	// Jenny Barnes
	{ id: 'parallelTalent', trait: 'talent', investigators: ['02003'] },
	// Father Mateo
	{ id: 'parallelSeal', trait: 'seal', investigators: ['04004'] }
];

/** The investigators with a parallel. */
export const PARALLEL_INVESTIGATORS = [
	'01001', // Roland Banks
	'01002', // Daisy Walker
	'01003', // "Skids" O'Toole
	'01004', // Agnes Baker
	'01005', // Wendy Adams
	'02001', // Zoey Samaras
	'02002', // Rex Murphy
	'02003', // Jenny Barnes
	'02004', // Jim Culver
	'02005', // "Ashcan" Pete
	'03006', // Lola Hayes
	'04004', // Father Mateo
	'08007' // Monterey Jack
];

export const INVESTIGATOR_MODULES: InvestigatorWidgetModule[] = [
	// Daisy Walker
	investigatorWidgets(
		['01002'],
		[
			{
				id: 'daisyTomes',
				slug: 'tome-asset-usage',
				label: m.framework_label_daisy_tomes,
				fullWidth: true
			}
		]
	),
	investigatorWidgets(SECONDARY_CLASS_INVESTIGATORS, [
		{
			id: 'secondaryClassUsage',
			slug: 'secondary-class-card-usage',
			label: m.framework_label_secondary_class_usage,
			back: 'regular',
			fullWidth: true
		}
	]),
	investigatorWidgets(SPLASH_INVESTIGATORS, [
		{
			id: 'splashUsage',
			slug: 'splash-card-usage',
			label: m.framework_label_splash_usage,
			investigatorLabel: m.framework_label_splash_usage_investigator,
			back: 'regular',
			fullWidth: true
		},
		{
			id: 'splashRanking',
			slug: 'most-used-splash-cards',
			label: m.framework_label_splash_ranking,
			investigatorLabel: m.framework_label_splash_ranking_investigator,
			back: 'regular'
		}
	]),
	investigatorWidgets(PARALLEL_INVESTIGATORS, [
		{
			id: 'parallelPlayerCardUsage',
			slug: 'parallel-back-player-card-usage',
			label: m.framework_label_player_card_usage_parallel,
			investigatorLabel: m.framework_label_player_card_usage_investigator,
			back: 'parallel',
			fullWidth: true
		}
	]),
	...PARALLEL_BACK_SPLASHES.map(({ id, classes, investigators }) => {
		const cls = () => classes.map((c) => m.shared_class({ class: c })).join(' / ');
		return investigatorWidgets(investigators, [
			{
				id,
				slug: `parallel-back-${classes.join('-')}-splash-usage`,
				label: () => m.framework_label_parallel_splash({ cls: cls() }),
				investigatorLabel: ({ decks }) =>
					m.framework_label_parallel_splash_investigator({ cls: cls(), decks }),
				back: 'parallel',
				fullWidth: true
			}
		]);
	}),
	...PARALLEL_BACK_TRAITS.map(({ id, trait, investigators }) => {
		const cards = () => m.framework_parallel_trait({ trait });
		return investigatorWidgets(investigators, [
			{
				id,
				slug: `parallel-back-${trait}-card-usage`,
				label: () => m.framework_label_parallel_trait({ cards: cards() }),
				investigatorLabel: ({ decks }) =>
					m.framework_label_parallel_trait_investigator({ cards: cards(), decks }),
				back: 'parallel',
				fullWidth: true
			}
		]);
	})
];
