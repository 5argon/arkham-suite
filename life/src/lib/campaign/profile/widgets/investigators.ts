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

/** A trait a card back lets cards in by. */
export interface TraitAccess {
	id: string;
	/** `seal` for the cards with "seal". */
	trait: string;
	investigators: CardCode[];
	/** Those of them the trait is nothing but access to: their ability doesn't name it, so a card of
	 *  their own class, or a neutral one, is no different from the rest of those. Their widget leaves
	 *  these out. */
	accessOnly?: CardCode[];
	/** Those whose regular back takes most of the trait already: the parallel back's widget is the cards
	 *  only it can take. */
	parallelOnly?: CardCode[];
	/** Those whose parallel back lets the trait in too: the regular back's widget counts the decks with
	 *  either. */
	eitherBack?: CardCode[];
}

/** The traits the regular backs let cards in by. The abilities of Marie Lambeau, Wilson Richards
 *  and Michael McGlen name one. */
export const REGULAR_BACK_TRAITS: TraitAccess[] = [
	// Kōhaku Narukami; Father Mateo
	{
		id: 'regularBlessed',
		trait: 'blessed',
		investigators: ['04004', '10012'],
		accessOnly: ['04004', '10012'],
		eitherBack: ['04004']
	},
	// Kōhaku Narukami
	{ id: 'regularCursed', trait: 'cursed', investigators: ['10012'], accessOnly: ['10012'] },
	// Amina Zidane
	{ id: 'regularCharm', trait: 'charm', investigators: ['09011'], accessOnly: ['09011'] },
	// Michael McGlen
	{ id: 'regularFirearm', trait: 'firearm', investigators: ['11011'] },
	// Finn Edwards
	{ id: 'regularIllicit', trait: 'illicit', investigators: ['04003'], accessOnly: ['04003'] },
	// Wilson Richards, beside the Tools his ability names
	{ id: 'regularTool', trait: 'tool', investigators: ['09008', '10001'], accessOnly: ['09008'] },
	{
		id: 'regularImprovised',
		trait: 'improvised',
		investigators: ['10001', '11001'],
		accessOnly: ['10001', '11001']
	},
	{ id: 'regularUpgrade', trait: 'upgrade', investigators: ['10001'], accessOnly: ['10001'] },
	// Marion Tavares, who chooses one of them
	{ id: 'regularFortune', trait: 'fortune', investigators: ['11001'], accessOnly: ['11001'] },
	{ id: 'regularGambit', trait: 'gambit', investigators: ['11001'], accessOnly: ['11001'] },
	// Silas Marsh, Hank Samson
	{
		id: 'regularInnate',
		trait: 'innate',
		investigators: ['07005', '10015'],
		accessOnly: ['07005', '10015']
	},
	// Kate Winthrop, whose ability uses the assets (kateScienceAssets)
	{ id: 'regularScience', trait: 'science', investigators: ['10004'], accessOnly: ['10004'] },
	{ id: 'regularInsight', trait: 'insight', investigators: ['10004'], accessOnly: ['10004'] },
	// Amanda Sharpe, whose own class has Practiced skills for her ability to repeat
	{ id: 'regularPracticed', trait: 'practiced', investigators: ['07002'] },
	// Ursula Downs
	{ id: 'regularRelic', trait: 'relic', investigators: ['04002'], accessOnly: ['04002'] },
	// Marie Lambeau
	{ id: 'regularSpell', trait: 'spell', investigators: ['05006'] },
	// Akachi Onyele, Marie Lambeau, Kōhaku Narukami
	{
		id: 'regularOccult',
		trait: 'occult',
		investigators: ['03004', '05006', '10012'],
		accessOnly: ['03004', '05006', '10012']
	},
	// Calvin Wright, Hank Samson
	{
		id: 'regularSpirit',
		trait: 'spirit',
		investigators: ['04005', '10015'],
		accessOnly: ['04005', '10015']
	},
	// Mark Harrigan
	{ id: 'regularTactic', trait: 'tactic', investigators: ['03001'], accessOnly: ['03001'] },
	// Rita Young
	{ id: 'regularTrick', trait: 'trick', investigators: ['05005'], accessOnly: ['05005'] }
];

/** The traits the parallel backs let cards in by, and the cards that seal chaos tokens. Only Jenny
 *  Barnes's and Monterey Jack's parallel fronts name theirs. */
export const PARALLEL_BACK_TRAITS: TraitAccess[] = [
	// Daisy Walker, whose regular back's are in her Tome Asset Usage
	{ id: 'parallelTome', trait: 'tome', investigators: ['01002'], parallelOnly: ['01002'] },
	// Roland Banks
	{ id: 'parallelInsight', trait: 'insight', investigators: ['01001'], accessOnly: ['01001'] },
	// Roland Banks, "Ashcan" Pete
	{
		id: 'parallelTactic',
		trait: 'tactic',
		investigators: ['01001', '02005'],
		accessOnly: ['01001', '02005']
	},
	// "Ashcan" Pete
	{
		id: 'parallelImprovised',
		trait: 'improvised',
		investigators: ['02005'],
		accessOnly: ['02005']
	},
	// "Skids" O'Toole, Rex Murphy
	{
		id: 'parallelGambit',
		trait: 'gambit',
		investigators: ['01003', '02002'],
		accessOnly: ['01003', '02002']
	},
	// "Skids" O'Toole
	{ id: 'parallelFortune', trait: 'fortune', investigators: ['01003'], accessOnly: ['01003'] },
	// Agnes Baker, whose parallel front uses their events (agnesSpellEvents); Jim Culver
	{
		id: 'parallelSpell',
		trait: 'spell',
		investigators: ['01004', '02004'],
		accessOnly: ['01004', '02004']
	},
	// Agnes Baker
	{ id: 'parallelOccult', trait: 'occult', investigators: ['01004'], accessOnly: ['01004'] },
	// Wendy Adams, Zoey Samaras; Father Mateo, whose regular back's are in his other Blessed widget
	{
		id: 'parallelBlessed',
		trait: 'blessed',
		investigators: ['01005', '02001', '04004'],
		accessOnly: ['01005', '02001', '04004'],
		parallelOnly: ['04004']
	},
	// Wendy Adams, Rex Murphy, Jim Culver
	{
		id: 'parallelCursed',
		trait: 'cursed',
		investigators: ['01005', '02002', '02004'],
		accessOnly: ['01005', '02002', '02004']
	},
	// Zoey Samaras, Monterey Jack
	{
		id: 'parallelCharm',
		trait: 'charm',
		investigators: ['02001', '08007'],
		accessOnly: ['02001']
	},
	// Monterey Jack
	{ id: 'parallelRelic', trait: 'relic', investigators: ['08007'] },
	// Jenny Barnes
	{ id: 'parallelTalent', trait: 'talent', investigators: ['02003'] },
	// Father Mateo
	{ id: 'parallelSeal', trait: 'seal', investigators: ['04004'], accessOnly: ['04004'] }
];

/** The investigators whose parallel front has traits that change the Specialist cards they can take. */
export const PARALLEL_SPECIALIST_INVESTIGATORS = [
	'01005', // Wendy Adams: Blessed, Cursed
	'02002', // Rex Murphy: Cursed
	'02003', // Jenny Barnes: Socialite
	'02004' // Jim Culver: Cursed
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

/** The widget of a trait, "Non-Guardian Tactic" where that is access only. */
function traitWidgets(
	{ id, trait, investigators, accessOnly, parallelOnly }: TraitAccess,
	slug: string,
	label: (a: { cards: string }) => string
): InvestigatorWidgetModule {
	const cards = () => m.framework_trait({ trait });
	return investigatorWidgets(investigators, [
		{
			id,
			slug,
			label: () => label({ cards: cards() }),
			investigatorLabel: ({ investigator, cls }) => {
				const shown = accessOnly?.includes(investigator)
					? m.framework_trait_other_classes({ cls, cards: cards() })
					: cards();
				return parallelOnly?.includes(investigator)
					? m.framework_label_parallel_only_trait({ cards: shown })
					: label({ cards: shown });
			},
			fullWidth: true
		}
	]);
}

export const INVESTIGATOR_MODULES: InvestigatorWidgetModule[] = [
	// Daisy Walker
	investigatorWidgets(
		['01002'],
		[
			{
				id: 'daisyTomes',
				slug: 'tome-asset-usage',
				label: m.framework_label_tome_assets,
				fullWidth: true
			}
		]
	),
	investigatorWidgets(SECONDARY_CLASS_INVESTIGATORS, [
		{
			id: 'secondaryClassUsage',
			slug: 'secondary-class-card-usage',
			label: m.framework_label_secondary_class_usage,
			fullWidth: true
		}
	]),
	investigatorWidgets(SPLASH_INVESTIGATORS, [
		{
			id: 'splashUsage',
			slug: 'splash-card-usage',
			label: m.framework_label_splash_usage,
			fullWidth: true
		},
		{
			id: 'splashRanking',
			slug: 'most-used-splash-cards',
			label: m.framework_label_splash_ranking
		}
	]),
	...REGULAR_BACK_TRAITS.map((access) =>
		traitWidgets(access, `${access.trait}-card-usage`, m.framework_label_trait_usage)
	),
	// Zoey Samaras: her ability answers becoming engaged
	investigatorWidgets(
		['02001'],
		[
			{
				id: 'zoeyEngage',
				slug: 'engage-card-usage',
				label: m.framework_label_engage_cards,
				fullWidth: true
			}
		]
	),
	// Rex Murphy: his ability answers succeeding by 2 or more
	investigatorWidgets(
		['02002'],
		[
			{
				id: 'rexSucceedBy',
				slug: 'investigation-succeed-by-card-usage',
				label: m.framework_label_investigation_succeed_by_cards,
				fullWidth: true
			}
		]
	),
	// Jenny Barnes: her elder sign counts her resources, and she gains more of them
	investigatorWidgets(
		['02003'],
		[
			{
				id: 'jennyBigMoney',
				slug: 'big-money-card-usage',
				label: m.framework_label_big_money_cards,
				fullWidth: true
			},
			{
				id: 'jennyBigSpending',
				slug: 'big-spending-card-usage',
				label: m.framework_label_big_spending_cards,
				fullWidth: true
			}
		]
	),
	// Jim Culver: his ability makes the skull 0, and his elder sign a skull
	investigatorWidgets(
		['02004'],
		[
			{
				id: 'jimFindsSkull',
				slug: 'token-manipulation-card-usage',
				label: m.framework_label_token_manipulation_cards,
				fullWidth: true
			},
			{
				id: 'jimSkullPayoff',
				slug: 'skull-payoff-card-usage',
				label: m.framework_label_skull_payoff_cards,
				fullWidth: true
			}
		]
	),
	// "Ashcan" Pete: his ability readies an asset
	investigatorWidgets(
		['02005'],
		[
			{
				id: 'peteExhaustingAssets',
				slug: 'self-exhausting-asset-usage',
				label: m.framework_label_self_exhausting_assets,
				fullWidth: true
			}
		]
	),
	// Agnes Baker: her ability answers horror placed on her
	investigatorWidgets(
		['01004'],
		[
			{
				id: 'agnesHorrorTaking',
				slug: 'horror-taking-card-usage',
				label: m.framework_label_horror_taking_cards,
				fullWidth: true
			}
		]
	),
	// Mark Harrigan
	investigatorWidgets(
		['03001'],
		[
			{
				id: 'markHealth',
				slug: 'two-health-card-usage',
				label: m.framework_label_two_health_cards,
				fullWidth: true
			}
		]
	),
	// Minh Thi Phan
	investigatorWidgets(
		['03002'],
		[
			{
				id: 'minhWildIcons',
				slug: 'wild-icon-card-usage',
				label: m.framework_label_wild_icon_cards,
				fullWidth: true
			}
		]
	),
	// Wendy Adams, for her amulet, Sefina Rousseau, Luke Robinson and Marion Tavares
	investigatorWidgets(
		['01005', '03003', '06004', '11001'],
		[
			{
				id: 'eventUsage',
				slug: 'event-usage',
				label: m.framework_label_event_usage,
				fullWidth: true
			}
		]
	),
	// Akachi Onyele
	investigatorWidgets(
		['03004'],
		[
			{
				id: 'akachiCharges',
				slug: 'charges-card-usage',
				label: m.framework_label_charges_cards,
				fullWidth: true
			}
		]
	),
	// William Yorick, Dexter Drake
	investigatorWidgets(
		['03005', '07004'],
		[
			{
				id: 'assetUsage',
				slug: 'asset-usage',
				label: m.framework_label_asset_usage,
				fullWidth: true
			}
		]
	),
	// William Yorick: his ability plays an asset or event from his discard pile
	investigatorWidgets(
		['03005'],
		[
			{
				id: 'yorickExpendableAssets',
				slug: 'expendable-asset-usage',
				label: m.framework_label_expendable_assets,
				fullWidth: true
			},
			{
				id: 'yorickSelfDiscardingAssets',
				slug: 'self-discarding-asset-usage',
				label: m.framework_label_self_discarding_assets,
				fullWidth: true
			}
		]
	),
	// William Yorick, Leo Anderson, Charlie Kane
	investigatorWidgets(
		['03005', '04001', '09018'],
		[
			{
				id: 'allyUsage',
				slug: 'ally-asset-usage',
				label: m.framework_label_ally_assets,
				fullWidth: true
			}
		]
	),
	// Leo Anderson: his ability plays an Ally each turn for 1 less
	investigatorWidgets(
		['04001'],
		[
			{
				id: 'leoValueAllies',
				slug: 'value-ally-usage',
				label: m.framework_label_value_allies,
				fullWidth: true
			},
			{
				id: 'leoAllySupport',
				slug: 'ally-support-card-usage',
				label: m.framework_label_ally_support_cards,
				fullWidth: true
			}
		]
	),
	// Ursula Downs
	investigatorWidgets(
		['04002'],
		[
			{
				id: 'ursulaInvestigate',
				slug: 'investigate-action-card-usage',
				label: m.framework_label_investigate_cards,
				fullWidth: true
			}
		]
	),
	// Father Mateo: his regular front turns an auto-fail into an elder sign, and his elder sign succeeds
	investigatorWidgets(
		['04004'],
		[
			{
				id: 'mateoElderSign',
				slug: 'elder-sign-forcing-card-usage',
				label: m.framework_label_mateo_elder_sign,
				fullWidth: true
			},
			{
				id: 'mateoTokenManipulation',
				slug: 'regular-front-token-manipulation-card-usage',
				label: m.framework_label_mateo_token_manipulation,
				fullWidth: true
			}
		]
	),
	// Father Mateo, on his parallel front, which seals and resolves bless tokens
	investigatorWidgets(
		['04004'],
		[
			{
				id: 'mateoBless',
				slug: 'parallel-front-bless-token-card-usage',
				label: m.framework_label_mateo_bless,
				fullWidth: true
			}
		]
	),
	// Calvin Wright: stronger with each damage and horror on him, so he stays near defeat
	investigatorWidgets(
		['04005'],
		[
			{
				id: 'calvinToughAssets',
				slug: 'health-sanity-asset-usage',
				label: m.framework_label_tough_assets,
				fullWidth: true
			},
			{
				id: 'calvinDefeatPrevention',
				slug: 'defeat-prevention-card-usage',
				label: m.framework_label_defeat_prevention,
				fullWidth: true
			},
			{
				id: 'calvinSelfHarm',
				slug: 'self-damage-horror-card-usage',
				label: m.framework_label_self_harm,
				fullWidth: true
			},
			{
				id: 'calvinNearDeath',
				slug: 'near-death-payoff-card-usage',
				label: m.framework_label_near_death,
				fullWidth: true
			}
		]
	),
	// Calvin Wright, Daniela Reyes: taking the others' attacks and damage hurts Calvin sooner, and brings
	// Daniela the attacks her abilities answer
	investigatorWidgets(
		['04005', '08001', '12001'],
		[
			{
				id: 'tankingCards',
				slug: 'tanking-card-usage',
				label: m.framework_label_tanking_cards,
				fullWidth: true
			}
		]
	),
	// Ursula Downs, Monterey Jack: their abilities answer moving
	investigatorWidgets(
		['04002', '08007'],
		[
			{
				id: 'movementCards',
				slug: 'movement-card-usage',
				label: m.framework_label_movement_cards,
				fullWidth: true
			}
		]
	),
	// Carolyn Fern, both chapters: their abilities answer healing horror
	investigatorWidgets(
		['05001', '60251'],
		[
			{
				id: 'healsHorror',
				slug: 'heals-horror-card-usage',
				label: m.framework_label_heals_horror,
				fullWidth: true
			},
			{
				id: 'healHorrorPayoff',
				slug: 'horror-healing-payoff-card-usage',
				label: m.framework_label_heal_horror_payoff,
				fullWidth: true
			}
		]
	),
	// Vincent Lee: his ability answers healing damage
	investigatorWidgets(
		['09004'],
		[
			{
				id: 'healDamagePayoff',
				slug: 'damage-healing-payoff-card-usage',
				label: m.framework_label_heal_damage_payoff,
				fullWidth: true
			}
		]
	),
	// Joe Diamond: his hunch deck is of Insight events
	investigatorWidgets(
		['05002'],
		[
			{
				id: 'joeInsightEvents',
				slug: 'insight-event-usage',
				label: m.framework_label_insight_events,
				fullWidth: true
			}
		]
	),
	// Mandy Thompson
	investigatorWidgets(
		['06002'],
		[
			{
				id: 'mandyDeckSearch',
				slug: 'deck-search-card-usage',
				label: m.framework_label_deck_search_cards,
				fullWidth: true
			},
			{
				id: 'mandyEncounterDeckSearch',
				slug: 'encounter-deck-search-card-usage',
				label: m.framework_label_encounter_deck_search_cards,
				fullWidth: true
			}
		]
	),
	// Tommy Muldoon
	investigatorWidgets(
		['06001'],
		[
			{
				id: 'tommySoakAssets',
				slug: 'health-sanity-asset-usage',
				label: m.framework_label_health_sanity_assets,
				fullWidth: true
			}
		]
	),
	// Kate Winthrop
	investigatorWidgets(
		['10004'],
		[
			{
				id: 'kateScienceAssets',
				slug: 'science-asset-usage',
				label: m.framework_label_science_assets,
				fullWidth: true
			}
		]
	),
	// Joe Diamond, Kate Winthrop
	investigatorWidgets(
		['05002', '10004'],
		[
			{
				id: 'toolAssetUsage',
				slug: 'tool-asset-usage',
				label: m.framework_label_tool_assets,
				fullWidth: true
			}
		]
	),
	// Charlie Kane
	investigatorWidgets(
		['09018'],
		[
			{
				id: 'charlieLevel1To2',
				slug: 'level-1-2-non-ally-card-usage',
				label: m.framework_label_charlie_level_1_2,
				fullWidth: true
			}
		]
	),
	// Finn Edwards, Rita Young: their abilities answer evading
	investigatorWidgets(
		['04003', '05005'],
		[
			{
				id: 'evadeActionUsage',
				slug: 'evade-action-card-usage',
				label: m.framework_label_evade_cards,
				fullWidth: true
			},
			{
				id: 'evadePayoffUsage',
				slug: 'evade-payoff-card-usage',
				label: m.framework_label_evade_payoff_cards,
				fullWidth: true
			}
		]
	),
	// Preston Fairmont
	investigatorWidgets(
		['05003'],
		[
			{
				id: 'prestonServices',
				slug: 'service-card-usage',
				label: m.framework_label_service_cards,
				fullWidth: true
			}
		]
	),
	// Bob Jenkins
	investigatorWidgets(
		['08016'],
		[
			{
				id: 'bobItems',
				slug: 'item-asset-usage',
				label: m.framework_label_item_assets,
				fullWidth: true
			}
		]
	),
	// Amina Zidane
	investigatorWidgets(
		['09011'],
		[
			{
				id: 'aminaAssets',
				slug: 'cost-3-or-more-asset-usage',
				label: m.framework_label_cost_three_assets,
				fullWidth: true
			}
		]
	),
	// Marie Lambeau, Amina Zidane
	investigatorWidgets(
		['05006', '09011'],
		[
			{
				id: 'doomPlay',
				slug: 'doom-play-card-usage',
				label: m.framework_label_doom_play_cards,
				fullWidth: true
			}
		]
	),
	// Darrell Simmons
	investigatorWidgets(
		['09015'],
		[
			{
				id: 'darrellEvidence',
				slug: 'evidence-card-usage',
				label: m.framework_label_evidence_cards,
				fullWidth: true
			},
			{
				id: 'darrellShroudReduction',
				slug: 'shroud-reduction-card-usage',
				label: m.framework_label_shroud_reduction_cards,
				fullWidth: true
			},
			{
				id: 'darrellDifficultyReduction',
				slug: 'difficulty-reduction-card-usage',
				label: m.framework_label_difficulty_reduction_cards,
				fullWidth: true
			}
		]
	),
	// Diana Stanley
	investigatorWidgets(
		['05004'],
		[
			{
				id: 'dianaCancel',
				slug: 'effect-canceling-card-usage',
				label: m.framework_label_effect_canceling_cards,
				fullWidth: true
			},
			{
				id: 'dianaIgnore',
				slug: 'effect-ignoring-card-usage',
				label: m.framework_label_effect_ignoring_cards,
				fullWidth: true
			}
		]
	),
	// Gloria Goldberg
	investigatorWidgets(
		['11014'],
		[
			{
				id: 'gloriaEncounterDeckLook',
				slug: 'encounter-deck-look-card-usage',
				label: m.framework_label_encounter_deck_look_cards,
				fullWidth: true
			}
		]
	),
	// Nathaniel Cho
	investigatorWidgets(
		['60101'],
		[
			{
				id: 'nathanielFightEvents',
				slug: 'fight-event-usage',
				label: m.framework_label_fight_events,
				fullWidth: true
			},
			{
				id: 'nathanielDamageEvents',
				slug: 'non-fight-damage-event-usage',
				label: m.framework_label_damage_events,
				fullWidth: true
			}
		]
	),
	// Harvey Walters
	investigatorWidgets(
		['60201'],
		[
			{
				id: 'harveyDraws',
				slug: 'investigator-deck-draw-card-usage',
				label: m.framework_label_deck_draw_cards,
				fullWidth: true
			}
		]
	),
	// Lucius Galloway: his Book of Verse adjusts the skill value
	investigatorWidgets(
		['11004'],
		[
			{
				id: 'luciusPrecision',
				slug: 'precision-card-usage',
				label: m.framework_label_precision_cards,
				fullWidth: true
			}
		]
	),
	// Winifred Habbamock
	investigatorWidgets(
		['60301'],
		[
			{
				id: 'winifredSucceedBy',
				slug: 'succeed-by-card-usage',
				label: m.framework_label_succeed_by_cards,
				fullWidth: true
			}
		]
	),
	// Jacqueline Fine
	investigatorWidgets(
		['60401'],
		[
			{
				id: 'jacquelineTokenReveal',
				slug: 'token-revealing-card-usage',
				label: m.framework_label_token_reveal_cards,
				fullWidth: true
			}
		]
	),
	// Stella Clark
	investigatorWidgets(
		['60501'],
		[
			{
				id: 'stellaFailBenefit',
				slug: 'fail-benefit-card-usage',
				label: m.framework_label_fail_benefit_cards,
				fullWidth: true
			}
		]
	),
	// Marie Lambeau
	investigatorWidgets(
		['05006'],
		[
			{
				id: 'marieSpellActions',
				slug: 'action-ability-spell-card-usage',
				label: m.framework_label_spell_action_abilities,
				fullWidth: true
			}
		]
	),
	// Sister Mary
	investigatorWidgets(
		['07001'],
		[
			{
				id: 'maryBless',
				slug: 'bless-token-card-usage',
				label: m.framework_label_bless_cards,
				fullWidth: true
			}
		]
	),
	// Amanda Sharpe, Silas Marsh
	investigatorWidgets(
		['07002', '07005'],
		[
			{
				id: 'skillUsage',
				slug: 'skill-usage',
				label: m.framework_label_skill_cards,
				fullWidth: true
			}
		]
	),
	// Mark Harrigan, whose ability answers taking damage; Vincent Lee
	investigatorWidgets(
		['03001', '09004'],
		[
			{
				id: 'healsDamage',
				slug: 'heals-damage-card-usage',
				label: m.framework_label_heals_damage,
				fullWidth: true
			}
		]
	),
	// Alessandra Zorzi
	investigatorWidgets(
		['10009'],
		[
			{
				id: 'parleyUsage',
				slug: 'parley-card-usage',
				label: m.framework_label_parley_usage,
				fullWidth: true
			}
		]
	),
	// Agatha Crane, either of her
	investigatorWidgets(
		['11007', '11008'],
		[
			{
				id: 'agathaEvents',
				slug: 'spell-insight-event-usage',
				label: m.framework_label_agatha_events,
				fullWidth: true
			},
			{
				id: 'agathaSeal',
				slug: 'token-sealing-card-usage',
				label: m.framework_label_seal_cards,
				fullWidth: true
			},
			{
				id: 'agathaCancel',
				slug: 'token-canceling-card-usage',
				label: m.framework_label_token_canceling_cards,
				fullWidth: true
			},
			{
				id: 'agathaIgnore',
				slug: 'token-ignoring-card-usage',
				label: m.framework_label_token_ignoring_cards,
				fullWidth: true
			}
		]
	),
	// Lola Hayes
	investigatorWidgets(
		['03006'],
		[
			{
				id: 'lolaLevel3',
				slug: 'level-3-card-usage',
				label: m.framework_label_lola_level_3,
				fullWidth: true
			}
		]
	),
	// Lily Chen
	investigatorWidgets(
		['08010'],
		[
			{
				id: 'lilyDisciplines',
				slug: 'disciplines-taken',
				label: m.framework_label_lily_disciplines,
				fullWidth: true
			}
		]
	),
	// Roland Banks, on his parallel front
	investigatorWidgets(
		['01001'],
		[
			{
				id: 'rolandDirectives',
				slug: 'directives-taken',
				label: m.framework_label_roland_directives,
				fullWidth: true
			},
			{
				id: 'rolandInsightEvents',
				slug: 'parallel-front-non-fast-insight-event-usage',
				label: m.framework_label_roland_insight_events,
				fullWidth: true
			},
			{
				id: 'rolandTacticEvents',
				slug: 'parallel-front-non-fast-tactic-event-usage',
				label: m.framework_label_roland_tactic_events,
				fullWidth: true
			}
		]
	),
	investigatorWidgets(PARALLEL_SPECIALIST_INVESTIGATORS, [
		{
			id: 'parallelSpecialists',
			slug: 'parallel-front-specialist-card-usage',
			label: m.framework_label_parallel_specialists,
			fullWidth: true
		}
	]),
	// Jim Culver, on his parallel back
	investigatorWidgets(
		['02004'],
		[
			{
				id: 'jimSpiritDeck',
				slug: 'spirit-deck-ally-usage',
				label: m.framework_label_jim_spirit_deck,
				fullWidth: true
			}
		]
	),
	// Rex Murphy, on his parallel front, which places a clue for 2 curse tokens or the other way round:
	// the clue dropping archetype, and exactly 2 curse tokens
	investigatorWidgets(
		['02002'],
		[
			{
				id: 'rexClueDropping',
				slug: 'parallel-front-clue-dropping-card-usage',
				label: m.framework_label_rex_clue_dropping,
				fullWidth: true
			},
			{
				id: 'rexTwoCurses',
				slug: 'parallel-front-two-curse-token-card-usage',
				label: m.framework_label_rex_two_curses,
				fullWidth: true
			}
		]
	),
	// Jim Culver, on his parallel front, which answers a skull or curse token revealed
	investigatorWidgets(
		['02004'],
		[
			{
				id: 'jimCurses',
				slug: 'parallel-front-curse-token-card-usage',
				label: m.framework_label_jim_curses,
				fullWidth: true
			}
		]
	),
	// Agnes Baker, on her parallel front
	investigatorWidgets(
		['01004'],
		[
			{
				id: 'agnesSpellEvents',
				slug: 'parallel-front-spell-event-usage',
				label: m.framework_label_agnes_spell_events,
				fullWidth: true
			},
			{
				// Her front takes 2 off a Spell event's cost for 1 damage, all of it from cost 2 up.
				id: 'agnesCostlySpellEvents',
				slug: 'parallel-front-cost-2-spell-event-usage',
				label: m.framework_label_agnes_costly_spell_events,
				fullWidth: true
			}
		]
	),
	investigatorWidgets(PARALLEL_INVESTIGATORS, [
		{
			id: 'parallelPlayerCardUsage',
			slug: 'parallel-back-player-card-usage',
			label: m.framework_label_player_card_usage_parallel,
			fullWidth: true
		},
		{
			id: 'parallelLevelZeroCards',
			slug: 'parallel-back-most-used-cards',
			label: m.framework_label_parallel_level_zero_cards,
			fullWidth: true,
			config: [{ kind: 'count', fallback: 5, choices: [5, 10] }]
		},
		{
			id: 'parallelUpgradedCards',
			slug: 'parallel-back-most-used-upgraded-cards',
			label: m.framework_label_parallel_upgraded_cards,
			fullWidth: true,
			config: [{ kind: 'count', fallback: 5, choices: [5, 10] }]
		}
	]),
	// Lola Hayes, on her parallel back
	investigatorWidgets(
		['03006'],
		[
			{
				id: 'lolaParallelLevel3To4',
				slug: 'parallel-back-level-3-4-card-usage',
				label: m.framework_label_lola_parallel_level_3_4,
				fullWidth: true
			}
		]
	),
	...PARALLEL_BACK_SPLASHES.map(({ id, classes, investigators }) => {
		const cls = () => classes.map((c) => m.shared_class({ class: c })).join(' / ');
		return investigatorWidgets(investigators, [
			{
				id,
				slug: `parallel-back-${classes.join('-')}-splash-usage`,
				label: () => m.framework_label_parallel_splash({ cls: cls() }),
				fullWidth: true
			}
		]);
	}),
	...PARALLEL_BACK_TRAITS.map((access) =>
		traitWidgets(
			access,
			`parallel-back-${access.trait}-card-usage`,
			m.framework_label_parallel_trait
		)
	)
];
