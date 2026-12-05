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
			why: `Cards with the ${trait} trait, which the investigator's deckbuilding singles out (from other classes, where only those count).`,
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
				why: 'Her ability answers enemies engaging her: cards that make an enemy engage you or engage one, bold Engage or not (Dakota Garofalo).',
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
				why: 'His ability rewards succeeding an investigation by 2 or more: Succeed By cards an investigation can use, on an investigation or general. Not ones only on a Fight, Evade or Parley (Switchblade), nor skills without an intellect or wild icon (Overpower).',
				fullWidth: true
			}
		]
	),
	// "Skids" O'Toole: his extra action costs money he has to bring in
	investigatorWidgets(
		['01003'],
		[
			{
				id: 'skidsActionPayoff',
				slug: 'many-actions-payoff-card-usage',
				label: m.framework_label_action_count_payoff_cards,
				why: 'His regular front buys an extra action every turn: cards that get better for each action taken this turn or round, or spent on them (Pay Day, Chicago Typewriter).',
				fullWidth: true
			},
			{
				id: 'skidsExtraActions',
				slug: 'extra-action-card-usage',
				label: m.framework_label_extra_action_cards,
				why: 'His regular front buys one more action a turn, and cards that give more stack on it, for the Many Actions Payoff cards to count: cards that give an additional action.',
				fullWidth: true
			},
			{
				id: 'skidsResourceGain',
				slug: 'resource-gaining-card-usage',
				label: m.framework_label_resource_gain_cards,
				why: 'His regular front buys an extra action for 2 resources every turn and brings no money in, and his parallel front gambles resources to double them, a big-money build: cards that gain resources, for him or an investigator he chooses, counted on every deck of his. Not a refund of what the card spent (High Roller), nor a discount or a play at no cost (Economy).',
				fullWidth: true
			}
		]
	),
	// Jenny Barnes, Preston Fairmont: money is their engine
	investigatorWidgets(
		['02003', '05003'],
		[
			{
				id: 'bigMoneyUsage',
				slug: 'big-money-card-usage',
				label: m.framework_label_big_money_cards,
				why: "Jenny's elder sign counts her resources, and Preston's gains go to Family Inheritance: cards that want a big resource pool or grow it (Well Connected, Easy Street, The Black Fan), or spend from it and get it back (High Roller).",
				fullWidth: true
			},
			{
				id: 'bigSpendingUsage',
				slug: 'big-spending-card-usage',
				label: m.framework_label_big_spending_cards,
				why: 'Their money is for spending: an ability or a commit spending 3 or more resources at once or as many as you choose (Lola Santiago\'s X, Dalkura\'s 1-5, "Watch this!"), a stat pumped with them (Streetwise), or an event costing 5 or more, one that can discount itself too, as a deck without its engine pays it in full (Extensive Research costs 8 with a hand of 5). Left out only where the text makes a big spend impossible, not where it offers a cheaper way: not 2 at a time (Luke Robinson, Lucky Dice), nor an expensive asset, nor evidence spent from a card, nor a spend that comes back (High Roller gains its 3 back: Big Money).',
				fullWidth: true
			}
		]
	),
	// Preston Fairmont, Carson Sinclair: their skills are too low to test with, so results without a
	// test, and helping the others without a skill of their own
	investigatorWidgets(
		['05003', '09001'],
		[
			{
				id: 'testlessCards',
				slug: 'testless-card-usage',
				label: m.framework_label_testless_cards,
				why: "Their skills are too low to test with: cards that get a result with no skill test, as the rules have it (clues, damage, evading, moving or removing an enemy: Sneak Attack, Stray Cat, Lola Santiago). Not an effect during skill test timing, which is the test's: an 'if successful' result or an amount succeeded by (Cheap Shot's evade in ST.7), or an automatic success, which still makes the test (Toe to Toe); nor one waiting on a test's result (Belly of the Beast). A card with a test of its own besides stays (Lantern's discard for damage).",
				fullWidth: true
			},
			{
				id: 'statFreeSupport',
				slug: 'support-card-usage',
				label: m.framework_label_support_cards,
				why: 'Helping the others is what they can do best: support cards, which draw, heal, give resources, commit to their tests or move them.',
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
				why: 'A skull is 0 for him and his elder sign can be one, so cards that make a skull turn up more often: reveal more or another, choose, predict, seal other tokens away (Olive McBride, Premonition, Nkosi Mabati), or treat a token as a skull (Curse of Aeons). Not ones that only cancel or ignore a token.',
				fullWidth: true
			},
			{
				id: 'jimSkullPayoff',
				slug: 'skull-payoff-card-usage',
				label: m.framework_label_skull_payoff_cards,
				why: 'Aiming for skulls, cards with a bonus when a skull is revealed, alone or among the other symbols (Song of the Dead, Ritual Candles). Not bless- or curse-only payoffs.',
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
				why: 'His ability readies an asset: assets with an ability that exhausts them, so readying gives another use. Duke is his signature and stays out like every signature.',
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
				why: 'Her ability answers horror placed on her: cards that make you take horror, as a cost or on a chaos token.',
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
				why: 'Damage placed on his assets feeds his ability: assets with 2 or more health to take it.',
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
				why: 'Cards with a wild icon, for her ability on committed cards.',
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
				why: 'Her ability adds a charge to an asset entering play with charges: assets that start with charges.',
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
				why: 'He plays an asset from his discard pile after defeating an enemy, so assets worth losing and playing again: a non-ally with health or sanity that can be defeated, or any asset, ally too, whose uses playing it again renews (Canteen, Venturer). Not uses that refill themselves each round (Prophetic).',
				fullWidth: true
			},
			{
				id: 'yorickSelfDiscardingAssets',
				slug: 'self-discarding-asset-usage',
				label: m.framework_label_self_discarding_assets,
				why: "Assets that put themselves in his discard pile to play again: when their uses run out (Schoffner's Catalogue, Hunter's Instinct), for their ability (Beat Cop), or after their effect.",
				fullWidth: true
			}
		]
	),
	// William Yorick, Leo Anderson, Charlie Kane, Tommy Muldoon
	investigatorWidgets(
		['03005', '04001', '09018', '06001'],
		[
			{
				id: 'allyUsage',
				slug: 'ally-asset-usage',
				label: m.framework_label_ally_assets,
				why: 'Allies, which these investigators build around.',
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
				why: "He plays an Ally each turn for 1 less: allies whose health and sanity together are at least twice their printed cost (Guard Dog's 6 for 3), a missing one counting 0.",
				fullWidth: true
			},
			{
				id: 'leoAllySupport',
				slug: 'ally-support-card-usage',
				label: m.framework_label_ally_support_cards,
				why: 'Cards that support allies: more ally slots, or putting and swapping allies into play (Hit and Run, Calling in Favors, Charisma).',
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
				why: 'She investigates after moving: cards with a bold Investigate.',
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
				why: 'His regular front turns an auto-fail into an elder sign, and his elder sign succeeds: cards that make an elder sign, treating a token as one or resolving its effect (Seal of the Elder Sign, Eucatastrophe, Miracle Wish through its bonded Evanescent Ascension). Not ones that seal it away (Crystalline Elder Sign).',
				fullWidth: true
			},
			{
				id: 'mateoTokenManipulation',
				slug: 'regular-front-token-manipulation-card-usage',
				label: m.framework_label_mateo_token_manipulation,
				why: 'Beside the forcing ones, cards that make an elder sign turn up more often: reveal more or another, choose, predict, or seal other tokens away (Olive McBride, Grotesque Statue).',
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
				why: 'His parallel front seals and resolves bless tokens: bless token cards either back can take.',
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
				why: 'He grows stronger with each damage and horror on him, so he stays near defeat: assets, allies too, with 2 or more health or sanity to take hits for him.',
				fullWidth: true
			},
			{
				id: 'calvinDefeatPrevention',
				slug: 'defeat-prevention-card-usage',
				label: m.framework_label_defeat_prevention,
				why: 'Near defeat, what keeps him alive: stopping an attack or cancelling damage or horror (Perseverance). Not healing, which undoes his plan, nor tanking, which brings attacks onto him even when it cancels some ("Get behind me!").',
				fullWidth: true
			},
			{
				id: 'calvinSelfHarm',
				slug: 'self-damage-horror-card-usage',
				label: m.framework_label_self_harm,
				why: 'Cards that hurt him on purpose, as a cost or on a chaos token, to get near defeat sooner.',
				fullWidth: true
			},
			{
				id: 'calvinNearDeath',
				slug: 'near-death-payoff-card-usage',
				label: m.framework_label_near_death,
				why: 'Cards better the more hurt you are: little health or sanity left (Desperate Search, Sacrificial Doll), or scaling with the damage or horror on you (Fight or Flight).',
				fullWidth: true
			}
		]
	),
	// Daniela Reyes: her ability answers attacks on her alone
	investigatorWidgets(
		['08001'],
		[
			{
				id: 'danielaAttackRedirect',
				slug: 'attack-redirection-card-usage',
				label: m.framework_label_attack_redirect_cards,
				why: 'Her ability answers an enemy attacking her, not anyone at her location as in Chapter 2: cards that make an enemy attack her instead of another investigator.',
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
				why: "Taking the others' attacks and damage: it hurts Calvin sooner, and brings Daniela the attacks her abilities answer.",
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
				slug: 'mobility-card-usage',
				label: m.framework_label_movement_cards,
				why: 'Their abilities answer moving: Mobility cards, which move you or another investigator, give a Move, or connect locations (Shortcut, Pathfinder).',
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
				why: 'Their abilities answer healing horror: cards that heal horror.',
				fullWidth: true
			},
			{
				id: 'healHorrorPayoff',
				slug: 'horror-healing-payoff-card-usage',
				label: m.framework_label_heal_horror_payoff,
				why: 'Cards that reward healing horror rather than doing it (Soul Sanctification, Private Practice).',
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
				why: 'His ability answers healing damage: cards that reward healing damage rather than doing it (Surgical Kit, Soul Sanctification).',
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
				why: 'His hunch deck is of Insight events.',
				fullWidth: true
			}
		]
	),
	// Joe Diamond (Chapter 2): his ability draws a card after he successfully investigates
	investigatorWidgets(
		['12004'],
		[
			{
				id: 'successfulInvestigationPayoffUsage',
				slug: 'successful-investigation-payoff-card-usage',
				label: m.framework_label_successful_investigation_payoff_cards,
				why: 'His ability draws a card after he successfully investigates, at ST.6: cards that also trigger then (Dr. Milan Christopher, Scavenging), so one investigation sets off both.',
				fullWidth: true
			}
		]
	),
	// Tony Morgan: his extra action can only engage or fight an enemy with bounties
	investigatorWidgets(
		['06003'],
		[
			{
				id: 'tonyFightAssets',
				slug: 'fight-action-asset-usage',
				label: m.framework_label_fight_action_assets,
				why: 'His extra action can only engage or fight an enemy with bounties: assets with an [action] Fight to spend it on. Not a [fast] or reaction Fight (Garrote Wire, Service Revolver), which takes no action.',
				fullWidth: true
			},
			{
				id: 'tonyFightEvents',
				slug: 'fight-action-event-usage',
				label: m.framework_label_fight_action_events,
				why: 'His extra action can only engage or fight an enemy with bounties: Fight events played with an action. Not a Fast one (Counterpunch), which takes no action.',
				fullWidth: true
			},
			{
				id: 'tonyEngageCards',
				slug: 'engage-action-card-usage',
				label: m.framework_label_engage_action_cards,
				why: 'His extra action can also engage: assets and events with an Engage that costs an action (Righteous Hunt). Not a Fast one.',
				fullWidth: true
			}
		]
	),
	// Luke Robinson: one event each turn as if he were at a connecting location and engaged with each enemy
	// there
	investigatorWidgets(
		['06004'],
		[
			{
				id: 'lukeFightEvents',
				slug: 'fight-event-usage',
				label: m.framework_label_fight_events,
				why: 'Fight events, which he can aim at an enemy at a connecting location: he is engaged with each enemy there.',
				fullWidth: true
			},
			{
				id: 'lukeEvadeEvents',
				slug: 'evade-event-usage',
				label: m.framework_label_evade_events,
				why: 'Evade events, which he can aim at an enemy at a connecting location: he is engaged with each enemy there.',
				fullWidth: true
			},
			{
				id: 'lukeInvestigateEvents',
				slug: 'investigate-event-usage',
				label: m.framework_label_investigate_events,
				why: 'Investigate events, which he can aim at a connecting location, its shroud and its clues.',
				fullWidth: true
			},
			{
				id: 'lukeClueEvents',
				slug: 'clue-discovering-event-usage',
				label: m.framework_label_clue_discovering_events,
				why: 'Events that discover clues at your location (Working a Hunch, Drawn to the Flame), which he can take from a connecting location.',
				fullWidth: true
			},
			{
				id: 'lukeRangeEvents',
				slug: 'ranged-event-usage',
				label: m.framework_label_ranged_events,
				why: 'Events that already reach a connecting location (Shortcut, Spiritual Charm): played from one, they reach a location further. Not one that reaches any location anyway (Astral Travel).',
				fullWidth: true
			},
			{
				id: 'lukeAttachEvents',
				slug: 'location-attachment-event-usage',
				label: m.framework_label_location_attachment_events,
				why: 'Events that attach to your location (Barricade, Shortcut (2)), which he can attach to a connecting location instead.',
				fullWidth: true
			}
		]
	),
	// Bless and curse investigators: Sister Mary, Kōhaku Narukami, Father Mateo, Jim Culver and Rex Murphy
	// (parallel front), Zoey Samaras and Wendy Adams (parallel back)
	investigatorWidgets(
		['07001', '10012', '04004', '02001', '01005', '02004', '02002'],
		[
			{
				id: 'covenantUsage',
				slug: 'covenant-usage',
				label: m.framework_label_covenant_cards,
				why: 'A deck holds only one Covenant: the ones either back can take, lit by the decks that ran each, so a valid one not yet played stands out.',
				fullWidth: true
			}
		]
	),
	// Silas Marsh: after a chaos token is revealed, a committed skill goes back to his hand
	investigatorWidgets(
		['07005'],
		[
			{
				id: 'silasCommitRevealSkills',
				slug: 'commit-or-reveal-effect-skill-usage',
				label: m.framework_label_commit_reveal_skills,
				why: 'He takes a committed skill back after the chaos token is revealed: skills that already did their work when committed or on the reveal (Unrelenting, Eldritch Whispers) can come back for the next test.',
				fullWidth: true
			},
			{
				id: 'silasResultSkills',
				slug: 'success-or-failure-bonus-skill-usage',
				label: m.framework_label_result_bonus_skills,
				why: "Skills that give something more if the test succeeds or fails, or by how much (Deduction, Daring): seeing the token first, he can take one back when the result won't be the one it needs.",
				fullWidth: true
			}
		]
	),
	// Daniela Reyes: after an enemy attacks her, 1 damage to it or an automatic evade
	investigatorWidgets(
		['08001'],
		[
			{
				id: 'danielaThorns',
				slug: 'thorns-card-usage',
				label: m.framework_label_thorns_cards,
				why: 'Her ability already hurts the enemy that attacked: cards that hurt it too (Guard Dog, Counterpunch).',
				fullWidth: true
			},
			{
				id: 'danielaAttackCancel',
				slug: 'attack-canceling-card-usage',
				label: m.framework_label_attack_cancel_cards,
				why: 'Her ability answers an attack even if it was canceled: cards that cancel an attack (Dodge, Hypnotic Gaze), so she is attacked without being hurt.',
				fullWidth: true
			}
		]
	),
	// Joe Diamond: his hunch deck's Insight events turn up one at a time
	investigatorWidgets(
		['05002'],
		[
			{
				id: 'joeUnconditionalInsights',
				slug: 'unconditional-insight-event-usage',
				label: m.framework_label_unconditional_insight_events,
				why: 'His hunch deck is Insight events, and he can play the one that turns up: Insights with nothing to wait for, which can just be played as a bonus (Mind over Matter, Cryptic Research). One with a window to play in, or an enemy, clue or asset in play to act on, is left out.',
				fullWidth: true
			}
		]
	),
	// Norman Withers: he can play the top card of his deck
	investigatorWidgets(
		['08004'],
		[
			{
				id: 'unconditionalEvents',
				slug: 'unconditional-event-usage',
				label: m.framework_label_unconditional_events,
				why: 'He can play the top card of his deck: events with nothing to wait for, which can just be played as a bonus (Emergency Cache, Deep Knowledge). One with a window to play in, or an enemy, clue or asset in play to act on, is left out.',
				fullWidth: true
			}
		]
	),
	// Norman Withers: Livre d'Eibon, Written in the Stars and Astronomical Atlas play with skills
	investigatorWidgets(
		['08004'],
		[
			{
				id: 'normanSkills',
				slug: 'skill-usage',
				label: m.framework_label_skill_cards,
				why: "Skills he can take, which Livre d'Eibon, Written in the Stars and Astronomical Atlas play with from the top of his deck.",
				fullWidth: true
			}
		]
	),
	// Trish Scarborough: after she discovers clues at a location with an enemy, another clue or an
	// automatic evade
	investigatorWidgets(
		['07003'],
		[
			{
				id: 'trishClues',
				slug: 'clue-discovering-card-usage',
				label: m.framework_label_clue_discovering_cards,
				why: 'Her ability answers discovering clues at a location with an enemy: cards that discover clues.',
				fullWidth: true
			},
			{
				id: 'trishClueConsequence',
				slug: 'clue-consequence-card-usage',
				label: m.framework_label_clue_consequence_cards,
				why: "Clues discovered as a skill test's result, in ST.7 (Interrogate, Deduction), which her reaction follows.",
				fullWidth: true
			},
			{
				id: 'trishCluesWhileEngaged',
				slug: 'clue-discovering-while-engaged-card-usage',
				label: m.framework_label_clues_while_engaged_cards,
				why: 'Clues discovered without an action that provokes attacks of opportunity, so while an enemy is engaged with her: a Fast event (Working a Hunch), an action that says so (Scene of the Crime), or a Fight, Evade or Parley.',
				fullWidth: true
			},
			{
				id: 'trishEvadePayoff',
				slug: 'evade-payoff-card-usage',
				label: m.framework_label_evade_payoff_cards,
				why: 'Cards rewarding any evade, the automatic one her ability gives too (Pickpocketing, Dirty Fighting).',
				fullWidth: true
			},
			{
				id: 'trishEnemyPresence',
				slug: 'enemy-presence-card-usage',
				label: m.framework_label_enemy_presence_cards,
				why: 'Her ability needs an enemy where she finds clues: cards better with an enemy at her location or an exhausted one (Scene of the Crime, Clean Sneak), or that keep one engaged (String Along) or exhausted (Handcuffs) instead of getting rid of it.',
				fullWidth: true
			}
		]
	),
	// Patrice Hathaway: each upkeep she discards her hand and draws back to 5
	investigatorWidgets(
		['06005'],
		[
			{
				id: 'patricePlayOtherFromDiscard',
				slug: 'plays-other-cards-from-discard-card-usage',
				label: m.framework_label_plays_other_from_discard_cards,
				why: 'Her discard pile fills every upkeep: cards that play, put into play or commit another card from it (A Chance Encounter, De Vermis Mysteriis, Gift of Nodens). Those that play themselves are in the next widget.',
				fullWidth: true
			},
			{
				id: 'patriceSelfFromDiscard',
				slug: 'plays-itself-from-discard-card-usage',
				label: m.framework_label_plays_itself_from_discard_cards,
				why: 'Cards that play or commit themselves from the discard pile (Improvised Weapon, Winging It, Persistence): discarded with her hand each upkeep, they are still there to use.',
				fullWidth: true
			},
			{
				id: 'patriceDiscardPayoff',
				slug: 'discard-payoff-card-usage',
				label: m.framework_label_discard_payoff_cards,
				why: 'She discards her hand every upkeep: cards rewarded after you discard from hand (Lawrence Carlisle, Moonstone), or used from hand by discarding them (Anchor Chain).',
				fullWidth: true
			},
			{
				id: 'patriceRecursion',
				slug: 'discard-pile-recursion-card-usage',
				label: m.framework_label_discard_recursion_cards,
				why: 'What she discards can come back: cards that return cards from the discard pile to hand, deck or play (Scrounge for Supplies, Resourceful).',
				fullWidth: true
			},
			{
				id: 'patriceStash',
				slug: 'stashing-card-usage',
				label: m.framework_label_stashing_cards,
				why: 'Her hand is discarded every upkeep, but not what is kept out of it: cards that hold cards to draw later (Hunting Jacket, Katja Eastbank).',
				fullWidth: true
			},
			{
				id: 'patriceHandDiscard',
				slug: 'hand-discarding-card-usage',
				label: m.framework_label_hand_discard_cards,
				why: 'Her hand refills every upkeep, so cards that cost discarding from it are cheap for her (Cornered, Occult Invocation).',
				fullWidth: true
			},
			{
				id: 'patriceUnconditionalEvents',
				slug: 'unconditional-event-usage',
				label: m.framework_label_unconditional_events,
				why: 'Her hand is discarded and drawn back up every upkeep: events with nothing to wait for, which she can just play before they go (Emergency Cache, Keep Faith). One with a window to play in, or an enemy, clue or asset in play to act on, is left out.',
				fullWidth: true
			},
			{
				id: 'patriceSmallHand',
				slug: 'small-hand-card-usage',
				label: m.framework_label_small_hand_cards,
				why: 'Her hand is small and emptied every upkeep: cards better with few cards in hand (Last Chance, Madame Labranche).',
				fullWidth: true
			},
			{
				id: 'patriceWild',
				slug: 'wild-icon-card-usage',
				label: m.framework_label_wild_icon_cards,
				why: 'Cards with a wild icon: her hand is discarded each upkeep anyway, so committing them to any test costs nothing.',
				fullWidth: true
			},
			{
				id: 'patriceDilemma',
				slug: 'dilemma-card-usage',
				label: m.framework_label_dilemma_cards,
				why: 'She draws back up to 5 every upkeep and her Elder Sign shuffles her discard pile back in, so she draws a Dilemma again and again, and it resolves each time (Making Preparations, Fickle Fortune).',
				fullWidth: true
			}
		]
	),
	// George Barnaby: a card discarded from his hand goes beneath him and draws one; his hand size is
	// the cards beneath him
	investigatorWidgets(
		['11017'],
		[
			{
				id: 'georgeHandDiscard',
				slug: 'hand-discarding-card-usage',
				label: m.framework_label_hand_discard_cards,
				why: 'A card discarded from his hand goes beneath him, where he keeps it, and draws him a card: cards that cost discarding from your hand (Cornered, Act of Desperation).',
				fullWidth: true
			},
			{
				id: 'georgeDiscardPayoff',
				slug: 'discard-payoff-card-usage',
				label: m.framework_label_discard_payoff_cards,
				why: 'His max hand size is only the cards beneath him, so he discards often: cards rewarded after you discard from hand (Lawrence Carlisle, Moonstone), or used from hand by discarding them (Anchor Chain).',
				fullWidth: true
			},
			{
				id: 'georgeRecursion',
				slug: 'discard-pile-recursion-card-usage',
				label: m.framework_label_discard_recursion_cards,
				why: 'What he discards past the one he keeps can come back: cards that return cards from the discard pile to hand, deck or play (Scrounge for Supplies, Resourceful).',
				fullWidth: true
			},
			{
				id: 'georgeStash',
				slug: 'stashing-card-usage',
				label: m.framework_label_stashing_cards,
				why: 'Only one discard a phase goes beneath him, and the rest of what his small hand size makes him discard is lost: cards that hold cards out of his hand to draw later (Hunting Jacket, Katja Eastbank).',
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
				why: 'Her ability rewards searching your deck: cards that search it.',
				fullWidth: true
			},
			{
				id: 'mandyEncounterDeckSearch',
				slug: 'encounter-deck-search-card-usage',
				label: m.framework_label_encounter_deck_search_cards,
				why: 'Cards that search the encounter deck, beside the ones that search yours.',
				fullWidth: true
			}
		]
	),
	// Tommy Muldoon
	investigatorWidgets(
		['06001'],
		[
			{
				id: 'tommySoakNonAllies',
				slug: 'non-ally-health-sanity-asset-usage',
				label: m.framework_label_soak_non_allies,
				why: 'When an asset of his is defeated he gains a resource for each damage and horror on it and shuffles it back: assets other than allies with health or sanity (Bulletproof Vest, Leather Coat).',
				fullWidth: true
			},
			{
				id: 'tommyBigSoak',
				slug: 'health-sanity-asset-usage',
				label: m.framework_label_big_soak_assets,
				why: 'The more it soaked, the more he gains when it is defeated: assets, allies too, whose health and sanity add up to 4 or more (Guard Dog, Bulletproof Vest), a missing one counting 0.',
				fullWidth: true
			},
			{
				id: 'tommyDefeatPayoff',
				slug: 'defeat-payoff-card-usage',
				label: m.framework_label_defeat_payoff,
				why: "When an asset of his is defeated he gains a resource for each damage and horror on it and shuffles it back: cards that do something of their own when an asset is defeated (Rookie Cop's clue, Bodyguard's damage, Brother Xavier, Decorated Skull), so a defeat pays twice. Not one that exiles itself on defeat (Leather Coat, Cherished Keepsake), which leaves the game instead of coming back.",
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
				why: 'Science assets, which her ability rewards.',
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
				why: 'Tool assets, which their deckbuilding and abilities lean on.',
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
			},
			{
				id: 'charlieTwoIconAllies',
				slug: 'two-icon-ally-usage',
				label: m.framework_label_two_icon_allies,
				why: 'Exhausting an Ally during a test gives +1, and +1 more for each of its icons that match the test: Ally assets with two or more icons for one skill, a wild counting for any.',
				fullWidth: true
			},
			{
				id: 'charlieCreatureAllies',
				slug: 'creature-ally-usage',
				label: m.framework_label_creature_allies,
				why: 'Rod of Animalism adds 2 more ally slots, only for Creatures, and makes them cheaper: Creature Ally assets, which his deck takes of any class.',
				fullWidth: true
			}
		]
	),
	// Finn Edwards, Rita Young, Trish Scarborough (Chapter 2): the evade ecosystem. Finn and Trish have an
	// extra action only for evading, Rita's ability answers any evade, and evading feeds both payoffs.
	investigatorWidgets(
		['04003', '05005', '12007'],
		[
			{
				id: 'evadeActionUsage',
				slug: 'evade-action-card-usage',
				label: m.framework_label_evade_cards,
				why: "They evade a lot: Finn's and Trish's extra action is only for evading, and Rita's ability answers any evade. Cards with a bold Evade, or that take an evade action without one (Grappling Hook, Discipline).",
				fullWidth: true
			},
			{
				id: 'evadePayoffUsage',
				slug: 'evade-payoff-card-usage',
				label: m.framework_label_evade_payoff_cards,
				why: "Cards rewarding any evade, an automatic one in another test's ST.7 too (Pickpocketing, Dirty Fighting, Close Call), so the evade consequence cards set them off as well.",
				fullWidth: true
			},
			{
				id: 'successfulEvadePayoffUsage',
				slug: 'successful-evade-payoff-card-usage',
				label: m.framework_label_successful_evade_payoff_cards,
				why: 'Cards rewarding a successful evasion attempt, at ST.6 (Sticky Fingers, Belly of the Beast, Right Under Their Noses). An automatic evade is no successful one, so only their evade actions set these off.',
				fullWidth: true
			},
			{
				id: 'evadeConsequenceUsage',
				slug: 'evade-consequence-card-usage',
				label: m.framework_label_evade_consequence_cards,
				why: 'Cards that automatically evade an enemy as another test\'s result, in ST.7 (Cheap Shot or Polished Cane after an attack, Breaking and Entering after an investigation, Stunning Blow), so a Fight or an investigation evades too. They set off "after you evade" (Rita\'s ability, Covert Ops, Pickpocketing), not "after you successfully evade" (Sticky Fingers).',
				fullWidth: true
			}
		]
	),
	// Kymani Jones: an exhausted enemy they evade by its remaining health is discarded
	investigatorWidgets(
		['09008'],
		[
			{
				id: 'kymaniEvasion',
				slug: 'evasion-card-usage',
				label: m.framework_label_evasion_cards,
				why: 'Their ability discards an exhausted enemy they evade, so an enemy left exhausted takes one evade instead of two: cards that evade, automatically too, with or without a test (Cheap Shot after an attack, Breaking and Entering after an investigation, Stray Cat), or exhaust an enemy.',
				fullWidth: true
			},
			{
				id: 'kymaniSucceedBy',
				slug: 'evasion-succeed-by-card-usage',
				label: m.framework_label_evasion_succeed_by_cards,
				why: "Their ability needs an evade to succeed by the enemy's remaining health, so a big evade can pay twice: Succeed By cards an evasion attempt can use, on an evade or general. Not ones only on a Fight, Investigate or Parley, nor skills without an agility or wild icon.",
				fullWidth: true
			},
			{
				id: 'kymaniActionPayoff',
				slug: 'many-actions-payoff-card-usage',
				label: m.framework_label_action_count_payoff_cards,
				why: 'Grappling Hook takes up to 3 actions for the 2 it costs: cards that get better for each action performed this turn or round (Pay Day, Center Stage). Not one that counts actions spent on it (Chicago Typewriter).',
				fullWidth: true
			},
			{
				id: 'kymaniExtraActions',
				slug: 'extra-action-card-usage',
				label: m.framework_label_extra_action_cards,
				why: 'More actions for Grappling Hook to turn into more, and for the Many Actions Payoff cards to count: cards that give an additional action.',
				fullWidth: true
			}
		]
	),
	// Wilson Richards: +1 during skill tests on Tool assets
	investigatorWidgets(
		['10001'],
		[
			{
				id: 'wilsonToolTests',
				slug: 'skill-test-tool-usage',
				label: m.framework_label_skill_test_tools,
				why: 'He gets +1 skill value during skill tests on Tool assets: Tool assets whose own ability makes a test (a Fight, Investigate or Evade on it, or a test it initiates). A basic action taken through a Tool is no test on it.',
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
				why: 'Service assets, which his money pays for.',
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
				why: 'Item assets, which his ability trades and plays.',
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
				why: 'Assets costing 3 or more, which her ability pays for.',
				fullWidth: true
			},
			{
				id: 'aminaSkillTestAssets',
				slug: 'skill-test-asset-usage',
				label: m.framework_label_skill_test_assets,
				why: 'Her assets come into play with doom, and Word of Weal adds her [willpower] to a skill test on an asset with doom: assets whose own ability makes a test (Shrivelling, Rite of Seeking). A basic action taken through an asset is no test on it.',
				fullWidth: true
			},
			{
				id: 'aminaActionAssets',
				slug: 'action-ability-asset-usage',
				label: m.framework_label_action_ability_assets,
				why: 'Word of Woe places 1 doom on an asset to resolve its [action] ability without the action: assets with an [action] ability.',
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
				why: 'Their abilities want doom in play: cards that place doom or play with it.',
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
				why: 'His Kodak and ability run on evidence: cards that hold evidence.',
				fullWidth: true
			},
			{
				id: 'darrellShroudReduction',
				slug: 'shroud-reduction-card-usage',
				label: m.framework_label_shroud_reduction_cards,
				why: "Cards that reduce a location's shroud, as his evidence does.",
				fullWidth: true
			},
			{
				id: 'darrellDifficultyReduction',
				slug: 'difficulty-reduction-card-usage',
				label: m.framework_label_difficulty_reduction_cards,
				why: "Cards that reduce a test's difficulty or an enemy's fight or evade value.",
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
				why: 'Her ability answers cancelling: cards that cancel an effect or a chaos token. Not permanents, since the card goes beneath her.',
				fullWidth: true
			},
			{
				id: 'dianaIgnore',
				slug: 'effect-ignoring-card-usage',
				label: m.framework_label_effect_ignoring_cards,
				why: 'Her ability answers ignoring too: cards that ignore an effect or a chaos token. Not permanents, since the card goes beneath her.',
				fullWidth: true
			},
			{
				id: 'dianaSkills',
				slug: 'cancel-ignore-skill-usage',
				label: m.framework_label_diana_skills,
				why: 'Her ability puts a card that cancels or ignores an effect beneath her, and her Twilight Blade commits skills from there: skills that cancel or ignore an effect or a chaos token (Defiance, Mesmeric Influence), which come back again and again.',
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
				why: 'Her ability looks at the encounter deck: cards that look at it.',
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
				why: 'His ability answers events: events with a bold Fight.',
				fullWidth: true
			},
			{
				id: 'nathanielDamageEvents',
				slug: 'non-fight-damage-event-usage',
				label: m.framework_label_damage_events,
				why: 'Events that deal damage without an attack of their own (automatic damage).',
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
				why: 'His ability answers drawing: cards that draw.',
				fullWidth: true
			},
			{
				id: 'harveyBigHand',
				slug: 'big-hand-card-usage',
				label: m.framework_label_big_hand_cards,
				why: 'He draws a lot: cards that want a big hand, scaling with the cards in it or raising your hand size.',
				fullWidth: true
			},
			{
				id: 'harveyHandDiscard',
				slug: 'hand-discarding-card-usage',
				label: m.framework_label_hand_discard_cards,
				why: 'What a big hand pays with: cards that cost discarding cards from your hand (Occult Invocation, Idol of Xanatos).',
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
				why: 'Cards that reward succeeding by an exact amount, or adjust the amount to reach it.',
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
				why: 'Cards that reward succeeding by an amount.',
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
				why: 'Her ability reveals more chaos tokens: cards that reveal tokens or choose among them.',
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
				why: 'Her ability answers failing: cards that reward failing a test.',
				fullWidth: true
			}
		]
	),
	// Marie Lambeau
	investigatorWidgets(
		['05006'],
		[
			{
				id: 'marieSpellEvents',
				slug: 'extra-action-spell-event-usage',
				label: m.framework_label_marie_spell_events,
				why: "With doom among her cards she gets an extra action, only to play a Spell card or activate a Spell [action] ability: the Spell events it can play, the ones without Fast, or activate once in play (Power Word's [action] Parley). Not a Fast Spell event with nothing to activate, which takes no action (Ward of Protection, Deny Existence). The interesting choices, beside the Spell assets.",
				fullWidth: true
			},
			{
				id: 'marieSpellAssets',
				slug: 'extra-action-spell-asset-usage',
				label: m.framework_label_marie_spell_assets,
				why: 'With doom among her cards she gets an extra action, only to play a Spell card or activate a Spell [action] ability: Spell assets played with an action, or with an [action] ability to activate (Shrivelling, Scrying).',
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
				why: 'Her ability adds bless tokens: bless token cards.',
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
				why: "Healing damage feeds Vincent's ability and gives Mark more damage to take: cards that heal damage.",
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
				why: 'Her ability answers parleying: cards with a Parley.',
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
				why: 'Spell and Insight events, which her ability answers.',
				fullWidth: true
			},
			{
				id: 'agathaSeal',
				slug: 'token-sealing-card-usage',
				label: m.framework_label_seal_cards,
				why: 'Cards that seal chaos tokens.',
				fullWidth: true
			},
			{
				id: 'agathaCancel',
				slug: 'token-canceling-card-usage',
				label: m.framework_label_token_canceling_cards,
				why: 'Cards that cancel a chaos token.',
				fullWidth: true
			},
			{
				id: 'agathaIgnore',
				slug: 'token-ignoring-card-usage',
				label: m.framework_label_token_ignoring_cards,
				why: 'Cards that ignore a chaos token.',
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
			},
			{
				id: 'lolaPassiveBoost',
				slug: 'passive-stat-boost-asset-usage',
				label: m.framework_label_passive_boost_assets,
				why: 'Her role decides which cards she can play, but an asset that is in play keeps its skill bonus whatever her role: assets with a bonus that is always on, conditions or not (Dario El-Amin), not one only during an action (Magnifying Glass).',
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
				why: "His parallel front's Red Tape makes one event fast: Insight events that aren't fast already.",
				fullWidth: true
			},
			{
				id: 'rolandTacticEvents',
				slug: 'parallel-front-non-fast-tactic-event-usage',
				label: m.framework_label_roland_tactic_events,
				why: "His parallel front's Red Tape makes one event fast: Tactic events that aren't fast already.",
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
				why: 'His parallel front swaps placing 1 of his clues and adding 2 curse tokens: the clue dropping archetype, cards that place 1 of your clues (Forewarned) or pay off placing them (Research Notes, Press Pass).',
				fullWidth: true
			},
			{
				id: 'rexTwoCurses',
				slug: 'parallel-front-two-curse-token-card-usage',
				label: m.framework_label_rex_two_curses,
				why: "The other side of the swap: cards that can add exactly 2 curse tokens, as many as you choose too (Ríastrad, Accursed, Rite of Equilibrium's X).",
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
				why: 'His parallel front replenishes a charge after a skull or curse token: cards that add curse tokens, or reward resolving them (Favor of the Moon).',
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
				why: 'Her parallel front pays for Spell events with damage: Spell events either back can take.',
				fullWidth: true
			},
			{
				// Her front takes 2 off a Spell event's cost for 1 damage, all of it from cost 2 up.
				id: 'agnesCostlySpellEvents',
				slug: 'parallel-front-cost-2-spell-event-usage',
				label: m.framework_label_agnes_costly_spell_events,
				why: "Her parallel front takes 2 off a Spell event's cost for 1 damage, all of it from cost 2 up: Spell events costing 2 or more.",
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
