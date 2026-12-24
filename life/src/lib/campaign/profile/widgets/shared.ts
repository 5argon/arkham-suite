/** Widgets that are not tied to one campaign, grouped by the page they belong to. A page's picker
 *  lists them in this order. */
import { ILLUSTRATORS } from '$lib/campaign/utils/illustrators';
import * as m from '$lib/paraglide/messages.js';
import type { Needs, PaneId } from '../profile-settings';
import type { WidgetDef } from '../widget-def';

/** Why a card widget shows the cards it does, for whoever reviews a change to its card list. */
const WHY: Record<string, string> = {
	researchedCards: 'Cards with the Researched keyword, which a campaign unlocks.',
	xpCards:
		'Deck progression: cards that earn experience or victory points, or make upgrading and buying cards cheaper.',
	healingCards: 'Cards that heal damage or horror, any target.',
	blessCurseCards:
		'Cards that add, remove, seal or reward bless or curse tokens. Also cards for any symbol token or a token by its modifier, which bless and curse tokens are too (Butterfly Effect).',
	doomPlayCards: 'Cards that place doom on purpose or play with it.',
	passiveBoostAssets:
		'Assets with a skill bonus that is always on, conditions or not (Dario El-Amin), not one only during an action (Magnifying Glass).',
	chargeAssets: 'Assets that start with charges: "Uses (X charges)".',
	secretAssets: 'Assets that start with secrets: "Uses (X secrets)".',
	ammoAssets: 'Assets that start with ammo: "Uses (X ammo)".',
	supplyAssets: 'Assets that start with supplies: "Uses (X supplies)".',
	tankCards:
		'Cards that take hits for the team: another investigator\'s attack, damage or horror, or encounter card ("Let me handle this!"), or a teammate\'s damage moved onto your cards.',
	mobilityCards:
		'Cards that move you or another investigator, give a Move, or connect locations (Shortcut, Pathfinder). Not moving an enemy.',
	chargeSupportCards:
		'Cards that place, move or pool charges for other assets (Recharge, Twila Katherine Price).',
	secretSupportCards:
		'Cards that place, move or pool secrets for other assets (Truth from Fiction).',
	ammoSupportCards:
		'Cards that place, move or pool ammo for other assets (Extra Ammunition, Cleaning Kit).',
	supplySupportCards: 'Cards that place, move or pool supplies for other assets (Venturer).',
	assetSupportCards:
		'Cards that work with other assets: on one in play (Trusted, Tool Belt), bringing one back from the discard pile (Scavenging), more slots for them (Bandolier) or a kind of them taking none (Detective\'s Colt 1911s), or playing, fetching or caring about a kind of asset the text names (Prepared for the Worst\'s "[[Weapon]] asset"). Not a card giving itself away (Hatchet), sharing or freeing its own slot (Sled Dog, Sacrificial Doll) or triggering its own ability (Sword Cane).',
	eventSupportCards:
		'Cards that work with other events: bringing one back (Hunter\'s Instinct), playing one from elsewhere (Eidetic Memory), reacting to one being played (Ritual Dagger), or fetching or caring about a kind of event the text names ("[[Insight]] event").',
	skillSupportCards:
		"Cards that work with other skills: committing them from elsewhere (Copycat, Written in the Stars, Daredevil) or to another investigator's test (Bestow Resolve), caring how many are committed, bringing one back (Try and Try Again), adding icons to a committed card (Moon Pendant), or caring about a kind of skill the text names (Practice Makes Perfect). A skill card's rules about itself are left out: Leadership committed to another investigator's test, Persistence committed from the discard pile.",
	revisedCoreUpgrades:
		'The upgrades of Revised Core Set cards that come in other products, at a level the box does not print: Dodge (2), Guard Dog (2), Lucky! (3). Not Lucky! (2), which comes in the box. Read off the card data (name, level, product), not the tags.',
	thornsCards:
		"Cards that hurt the enemy that attacked: damage to the attacker (Guard Dog, Hunter's Armor), an attack aimed at it (Counterpunch, Survival Knife), or damage to an enemy at your location in answer to the attack (Retribution). One that hits back because you were hurt is Hurt Payoff too (Guard Dog).",
	hurtPayoffCards:
		"Cards that pay you back for being hurt: something gained when you take damage or horror (Detective Sherman, Lesson Learned (2)) or for each point taken (Blood Will Have Blood), something a soaking asset does when it is defeated (Brother Xavier's damage, Rookie Cop's clue), or hitting the attacker back, which is Thorns too (Guard Dog). Not stopping or healing the hit (\"I've had worse…\", Bandages).",
	forbiddenCards:
		"The cards the latest taboo list forbids, lit by every deck that ran one, also before it was forbidden. With each deck's own taboo setting respected, only by the decks that held it forbidden. Shown only while the taboo list is counted.",
	tabooCheaperCards:
		"The cards the latest taboo list makes cheaper to buy: a negative chain (Flurry of Blows) or losing Exceptional (Flute of the Outer Gods). Lit by the decks counting their taboo version, so with each deck's own taboo setting respected, only the decks that held it. Shown only while the taboo version is counted.",
	tabooCostlierCards:
		"The cards the latest taboo list makes costlier to buy: a positive chain (Scavenging) or gaining Exceptional (Key of Ys). Lit by the decks counting their taboo version, so with each deck's own taboo setting respected, only the decks that held it. Shown only while the taboo version is counted.",
	extraActionCards:
		'Cards that give you more actions: additional actions this turn (Leo De Luca, Ace in the Hole), or an action taken at once as if it were your turn (Quick Thinking, Swift Reflexes).',
	actionCountPayoffCards:
		'Cards that get better for each action you took or spend on them: this turn (Pay Day, Calculated Risk), this round (Center Stage), or on the ability (Chicago Typewriter). What extra actions feed. Not Take the Initiative, which gets worse.',
	drawTriggerCards:
		'Cards that react to being drawn themselves, mostly to be played on the spot without an action (Cryptic Writings, Winds of Power).',
	bigHandCards:
		"Cards that want a big hand: scaling with the cards in it, raising your hand size, or starting with more (Harvey Walters's cards, Studious).",
	handDiscardCards:
		'Cards that cost discarding cards from your hand (Occult Invocation, Idol of Xanatos): what a big hand pays with.',
	economyCards:
		"Cards that gain or give resources, make cards cheaper, pay from a card's stored resources, or play cards at no cost. Not a refund of what the card spent (High Roller).",
	resourceGainCards:
		'Cards that gain resources, for you or an investigator you choose: the part of Economy that is income. Not a refund of what the card spent (High Roller), nor moving resources between investigators (Teamwork).',
	discountCards:
		"Cards that make cards cheaper: a discount (Charles Ross, Esq.), a play at no cost (Memories of Another Life), or paying from a card's stored resources (Schoffner's Catalogue). Not a card making only itself cheaper (Extensive Research, Quick Shot) or playing only itself or its copy at no cost (Tristan Botley, Easy Mark), nor moving resources between investigators (Teamwork).",
	improvisedCards: 'Cards with the Improvised trait.',
	gambitCards: 'Cards with the Gambit trait, events and skills.',
	fortuneCards: 'Cards with the Fortune trait, events and skills.',
	agendaDoomCards:
		"Cards that work on the agenda's own doom: take doom off the agenda (Burn After Reading, Fickle Fortune) or off any card in play (Hallow), or cancel doom placed on it (Fortune or Fate). Keeping it from advancing is Mystifying Song, a signature this list leaves out. Not doom on your own cards or an enemy (Moonlight Ritual, Vamp, Handcuffs, Elle Rubash), which never touches the agenda's.",
	phaseCards:
		'Cards that skip or repeat a phase or a step of one: an extra investigation phase (Ultimate Sacrifice), skipping or repeating any phase (The Gold Pocket Watch), or skipping the mythos "draw encounter cards" step (A Watchful Peace, Deliverance).',
	treacheryHandlingCards:
		'Cards that answer a treachery or another encounter card: cancel its revelation (Ward of Protection, Protective Gear, "Fool me once..."), discard or blank it, take it from another investigator ("Let me handle this!") or hand yours over ("You handle this one!"), deal the draws out (First Watch), skip drawing them (A Watchful Peace) or take an enemy you chose instead (On the Hunt), discard one before it is drawn (Scroll of the Pharaohs), ignore what it would make you do (Deny Existence), or get through its test (Tooth of Eztli, Pnakotic Manuscripts). Not a reward for having passed it (Holy Rosary), nor discarding every card in your threat area to escape defeat (Cheat Death).',
	parleyCards: 'Cards that parley or reward it.',
	sealCards: "Cards that seal chaos tokens, or only work with sealed ones (ArkhamDB's seal list).",
	deckSearchCards:
		'Cards that search your deck or the encounter deck, or pay off being found by a search (Astounding Revelation).',
	encounterDeckLookCards: 'Cards that look at the encounter deck.',
	deckDrawCards: 'Cards that draw from your deck.',
	effectCancelCards: 'Cards that cancel or ignore an effect or a chaos token.',
	tokenCancelCards: 'Cards that cancel or ignore a chaos token.',
	tokenRevealCards: 'Cards that reveal chaos tokens, more of them, or choose among them.',
	difficultyReductionCards:
		"Cards that lower a test's difficulty, a shroud, or an enemy's fight or evade value.",
	succeedByCards:
		'Cards that reward succeeding a test by an amount, or change the amount (Daring Maneuver, Lab Coat).',
	precisionCards:
		'Cards that reward succeeding by an exact amount, or adjust the amount to reach it.',
	evadePayoffCards: 'Cards that reward evading an enemy (Pickpocketing).',
	damageCards:
		"Automatic damage, as players call it: damage without an attack of the card's own. Not damage added to an attack (Vicious Blow, Enchant Weapon).",
	failBenefitCards: 'Cards that reward failing a test.',
	evidenceCards: 'Cards that hold or spend evidence.',
	firearmSupportCards: 'Cards that support Firearm assets: ammo, slots, playing or refilling them.',
	resourceTalents:
		'Talents that turn your resources into skill value (Physical Training), not the Edge of the Earth ones that bring their own.',
	tarotCards:
		'Tarot cards, cards that work with them, and cards that use the tarot deck (Observed).',
	dilemmaEvents:
		'Dilemma events of The Scarlet Keys: drawn from your deck, their Revelation makes you choose (Predator or Prey, Fickle Fortune).',
	fastEvents: 'Events with the Fast keyword.',
	fightEvents: 'Events that make an attack (Backstab), bold or not (Hold Up).',
	evadeEvents: 'Events that make an evasion attempt, bold or not (Doppelgänger).',
	investigateEvents: 'Events with a bold Investigate.',
	parleyEvents: 'Events with a bold Parley.',
	spellActionAssets: 'Spell assets with a Fight, Investigate or Evade ability.',
	lastingEffectCards:
		'Cards that leave something in effect for a while: until the end of the turn, phase, round or game, or until your next test (Mind over Matter, Will to Survive). An extra action counts only when it waits for a later turn (Stella Clark, Guidance). Not an effect for this test only, which nearly every test effect is.',
	delayedEffectCards:
		'Cards that set up something to happen later on its own: at the end of your turn, the round or the phase, at the start of the next phase, or at the end of the game (Sleight of Hand, Backstab returning to your hand). Not what happens when the current test ends, which nearly every test card does.',
	asIfCards:
		'Cards that say "as if": something resolves as if the game state were different, such as being at another location, engaged with an enemy, or a card being in your hand (Guerrilla Tactics, Backpack).',
	enemyLocationControlCards:
		'Cards that decide where an enemy is: move it to a connecting location, anywhere, to you or by swapping places with it (Bait and Switch, Banish), send every moving enemy toward a location (Lure), or keep it from moving (Barricade).',
	enemyAttachmentCards:
		'Cards that attach to an enemy, hindering it or paying off while they stay (Bind Monster, Handcuffs, On the Hunt (3)). Not one that only acts on an enemy and is gone.',
	locationAttachmentCards:
		'Cards that attach to a location and change what happens there (Barricade, Ambush, Lure), traps and a weapon left there included (Rope Trap, Pitchfork).',
	eliminateSelfCards:
		'Cards that take you out of the scenario on purpose: defeated as the price of their effect ("I\'ll see you in hell!", Ghastly Revelation, Ultimate Sacrifice), or resigning to get out ("I\'m outta here!"). Not one that keeps you from being defeated (Cheat Death).',
	assetAttachmentCards:
		'Cards that attach to an asset to make it better (Trusted, Jury-Rig, Enchant Weapon), or hold assets attached to themselves (Quickdraw Holster). Not a card that only lets others attach to it (Dayana Esperence).'
};

/** A widget of the Player Cards and Investigators pages reads decks, which Log-only mode hides. */
const def = (
	id: string,
	slug: string,
	label: () => string,
	needs: Needs,
	panes: PaneId[],
	primaryPane: PaneId,
	rest: Partial<WidgetDef> = {}
): WidgetDef => ({
	id,
	slug,
	label,
	needs,
	panes,
	primaryPane,
	...(WHY[id] ? { why: WHY[id] } : {}),
	...rest
});

const CARD_PAGES: PaneId[] = ['cardsHome', 'cardClassDetail'];
const INVESTIGATOR_PAGES: PaneId[] = ['investigatorsHome', 'investigatorClassDetail'];
const wide = { fullWidth: true };
/** Carries the switch between every play and Standalone Mode plays alone. */
const scoped = { standaloneScoped: true };

/** A most-used ranking of a card type's page, in columns. */
const ranking = (id: string, slug: string, label: () => string, page: PaneId): WidgetDef =>
	def(id, slug, label, 'playerCards', [page, 'cardsHome'], page, {
		...wide,
		config: [{ kind: 'count', fallback: 5, choices: [5, 10] }]
	});

/** A usage grid of a card type's page. */
const usage = (id: string, slug: string, label: () => string, page: PaneId): WidgetDef =>
	def(id, slug, label, 'playerCards', [page], page, wide);

export const SHARED_WIDGETS: WidgetDef[] = [
	def(
		'overview',
		'campaign-overview',
		m.widget_overview,
		'campaigns',
		['campaignDetail'],
		'campaignDetail'
	),
	// Under log-only it reads the log's copy of the scenario records.
	def(
		'resolutionCoverage',
		'resolution-coverage',
		m.widget_resolution_coverage,
		'campaigns',
		['campaignDetail'],
		'campaignDetail'
	),
	def(
		'campaignRefractions',
		'refractions',
		m.widget_refractions,
		'campaigns',
		['campaignDetail'],
		'campaignDetail',
		wide
	),
	def(
		'ultimatumsBoons',
		'ultimatums-and-boons',
		m.widget_ultimatums_and_boons,
		'campaigns',
		['campaignsHome'],
		'campaignsHome',
		wide
	),
	def(
		'campaignsPlayed',
		'recently-played',
		m.home_campaigns_played_title,
		'campaigns',
		['campaignsHome', 'home'],
		'campaignsHome',
		{ defaultHidden: true }
	),
	def(
		'campaignOverview',
		'campaign-overview',
		m.widget_campaign_overview,
		'campaigns',
		['home', 'campaignsHome'],
		'home',
		wide
	),
	def(
		'clearGrid',
		'campaign-clear-grid',
		m.widget_clear_grid,
		'campaigns',
		['campaignsHome'],
		'campaignsHome',
		wide
	),
	def(
		'clearGridChapterOne',
		'campaign-clear-grid-chapter-one',
		m.widget_clear_grid_chapter_one,
		'campaigns',
		['campaignsHome'],
		'campaignsHome',
		{
			...wide,
			defaultHidden: true
		}
	),
	def(
		'clearGridChapterTwo',
		'campaign-clear-grid-chapter-two',
		m.widget_clear_grid_chapter_two,
		'campaigns',
		['campaignsHome'],
		'campaignsHome',
		{
			...wide,
			defaultHidden: true
		}
	),
	def('calendar', 'calendar', m.widget_calendar, 'campaigns', ['home', 'campaignsHome'], 'home'),
	def(
		'traumaTally',
		'deaths-insanities',
		m.widget_trauma_tally,
		'campaigns',
		['home', 'campaignsHome'],
		'campaignsHome',
		wide
	),
	def(
		'winLossRecord',
		'win-loss-record',
		m.widget_win_loss,
		'campaigns',
		['campaignsHome'],
		'campaignsHome',
		{ defaultHidden: true }
	),
	def(
		'achievements',
		'achievements',
		m.widget_achievements,
		'campaigns',
		['campaignDetail'],
		'campaignDetail',
		wide
	),
	def(
		'allAchievements',
		'all-achievements',
		m.widget_all_achievements,
		'campaigns',
		['campaignsHome'],
		'campaignsHome',
		wide
	),
	def(
		'scenarioXp',
		'victory-points-highscore',
		m.widget_scenario_xp,
		'campaigns',
		['campaignDetail'],
		'campaignDetail',
		{
			nonLog: 'full'
		}
	),
	def(
		'campaignReward',
		'campaign-reward',
		m.widget_standalone_reward,
		'campaigns',
		['campaignDetail'],
		'campaignDetail'
	),
	def(
		'specialInteractions',
		'special-interactions',
		m.widget_special_interactions,
		'campaigns',
		['campaignDetail'],
		'campaignDetail'
	),
	def(
		'standaloneUsage',
		'standalone-usage',
		m.widget_standalone_usage,
		'standalones',
		['home'],
		'home',
		{
			defaultHidden: true
		}
	),
	def(
		'rewardsUnlocked',
		'rewards-unlocked',
		m.widget_rewards_unlocked,
		'campaigns',
		['home', 'campaignsHome'],
		'home'
	),
	def(
		'standaloneOverview',
		'overview',
		m.widget_standalone_overview,
		'standalones',
		['standaloneDetail'],
		'standaloneDetail'
	),
	def(
		'standaloneReward',
		'campaign-reward',
		m.widget_standalone_reward,
		'standalones',
		['standaloneDetail'],
		'standaloneDetail'
	),
	def(
		'standaloneEndings',
		'endings',
		m.widget_standalone_endings,
		'standalones',
		['standaloneDetail'],
		'standaloneDetail'
	),
	def(
		'standaloneCards',
		'cards-earned',
		m.widget_standalone_cards,
		'standalones',
		['standaloneDetail'],
		'standaloneDetail'
	),
	def(
		'challengeScore',
		'score',
		m.widget_challenge_score,
		'standalones',
		['standaloneDetail'],
		'standaloneDetail'
	),
	def(
		'standaloneSources',
		'how-it-was-played',
		m.widget_standalone_sources,
		'standalones',
		['standaloneDetail'],
		'standaloneDetail'
	),
	def(
		'standalonesOverview',
		'standalone-overview',
		m.widget_standalones_overview,
		'standalones',
		['standalonesHome', 'home'],
		'standalonesHome',
		{ ...wide, ...scoped }
	),
	def(
		'standalonesOutcomesChapterOne',
		'standalone-outcomes-chapter-one',
		m.widget_standalones_outcomes_chapter_one,
		'standalones',
		['standalonesHome'],
		'standalonesHome',
		{ ...wide, ...scoped }
	),
	def(
		'standalonesOutcomesChapterTwo',
		'standalone-outcomes-chapter-two',
		m.widget_standalones_outcomes_chapter_two,
		'standalones',
		['standalonesHome'],
		'standalonesHome',
		{ ...wide, ...scoped }
	),
	def(
		'standalonesOutcomesChallengesChapterOne',
		'standalone-outcomes-challenges-chapter-one',
		m.widget_standalones_outcomes_challenges_chapter_one,
		'standalones',
		['standalonesHome'],
		'standalonesHome',
		{ ...wide, ...scoped }
	),
	def(
		'standalonesOutcomesChallengesChapterTwo',
		'standalone-outcomes-challenges-chapter-two',
		m.widget_standalones_outcomes_challenges_chapter_two,
		'standalones',
		['standalonesHome'],
		'standalonesHome',
		{ ...wide, ...scoped }
	),
	def(
		'standalonesCards',
		'standalone-cards',
		m.widget_standalones_cards,
		'standalones',
		['standalonesHome'],
		'standalonesHome',
		wide
	),
	def(
		'standaloneCalendar',
		'standalone-calendar',
		m.widget_standalone_calendar,
		'standalones',
		['standalonesHome'],
		'standalonesHome',
		scoped
	),
	def(
		'standaloneModeInvestigatorUsage',
		'standalone-mode-investigator-usage',
		m.widget_standalone_mode_investigator_usage,
		'standaloneMode',
		['standalonesHome'],
		'standalonesHome',
		wide
	),
	def(
		'standaloneModePlayerCardUsage',
		'standalone-mode-player-card-usage',
		m.widget_standalone_mode_player_card_usage,
		'standaloneMode',
		['standalonesHome'],
		'standalonesHome',
		wide
	),
	def(
		'standalonePlays',
		'plays',
		m.widget_standalone_plays,
		'standalones',
		['standaloneDetail'],
		'standaloneDetail'
	),
	def(
		'standaloneDeckXp',
		'deck-experience',
		m.widget_standalone_deck_xp,
		'standalones',
		['standaloneDetail'],
		'standaloneDetail'
	),

	def(
		'cardInsights',
		'share-of-cards-played',
		m.widget_card_insights,
		'playerCards',
		CARD_PAGES,
		'cardsHome',
		{
			...wide,
			classLabel: m.widget_card_insights_class
		}
	),
	def(
		'playerCardUsage',
		'player-card-usage',
		m.widget_player_card_usage,
		'playerCards',
		['home', ...CARD_PAGES, 'investigatorDetail'],
		'cardsHome',
		{
			...wide,
			classLabel: m.widget_player_card_usage_class
		}
	),
	def(
		'cardHistory',
		'core-set-card-usage',
		m.widget_card_history,
		'playerCards',
		['cardsHome', 'cardsCore'],
		'cardsCore',
		wide
	),
	def(
		'cardHistory2026',
		'core-set-2026-card-usage',
		m.widget_card_history_2026,
		'playerCards',
		['cardsHome', 'cardsCore'],
		'cardsCore',
		wide
	),
	def(
		'cardHistoryOnce',
		'core-set-cards-used-once',
		m.widget_card_history_once,
		'playerCards',
		['cardsHome', 'cardsCore'],
		'cardsCore',
		wide
	),
	def(
		'cardHistoryOnce2026',
		'core-set-2026-cards-used-once',
		m.widget_card_history_once_2026,
		'playerCards',
		['cardsHome', 'cardsCore'],
		'cardsCore',
		wide
	),
	def(
		'permanentCards',
		'permanent-card-usage',
		m.widget_permanent_cards,
		'playerCards',
		['cardsHome', 'cardsKeywords', 'cardsAsset'],
		'cardsKeywords',
		wide
	),
	def(
		'exceptionalCards',
		'exceptional-card-usage',
		m.widget_exceptional_cards,
		'playerCards',
		['cardsHome', 'cardsKeywords'],
		'cardsKeywords',
		wide
	),
	...[
		[1, m.widget_level1_cards] as const,
		[2, m.widget_level2_cards] as const,
		[3, m.widget_level3_cards] as const,
		[4, m.widget_level4_cards] as const,
		[5, m.widget_level5_cards] as const
	].map(([level, label]) =>
		def(
			`level${level}Cards`,
			`level-${level}-card-usage`,
			label,
			'playerCards',
			['cardsHome', 'cardsLevels'],
			'cardsLevels',
			wide
		)
	),
	def(
		'assetAttachmentCards',
		'asset-attachment-card-usage',
		m.widget_asset_attachment_cards,
		'playerCards',
		['cardsHome', 'cardsAsset'],
		'cardsAsset',
		wide
	),
	def(
		'covenantCards',
		'the-innsmouth-conspiracy-covenants',
		m.widget_covenant_cards,
		'playerCards',
		['cardsHome', 'cardsAsset'],
		'cardsAsset',
		wide
	),
	def(
		'tarotCards',
		'tarot-assets',
		m.widget_tarot_cards,
		'playerCards',
		['cardsHome', 'cardsAsset'],
		'cardsAsset',
		wide
	),
	def(
		'multiClassTalents',
		'multi-class-talents',
		m.widget_multi_class_talents,
		'playerCards',
		['cardsHome', 'cardsAsset'],
		'cardsAsset',
		wide
	),
	def(
		'dwlLevelThreePermanents',
		'the-dunwich-legacy-level-3-permanents',
		m.widget_dwl_level3_permanents,
		'playerCards',
		['cardsHome', 'cardsAsset'],
		'cardsAsset',
		wide
	),
	def(
		'clueSkills',
		'clue-discovering-skills',
		m.widget_clue_skills,
		'playerCards',
		['cardsHome', 'cardsSkill'],
		'cardsSkill',
		wide
	),
	def(
		'damageSkills',
		'damage-dealing-skills',
		m.widget_damage_skills,
		'playerCards',
		['cardsHome', 'cardsSkill'],
		'cardsSkill',
		wide
	),
	def(
		'eoteLevelOneSkills',
		'edge-of-the-earth-level-1-skills',
		m.widget_eote_level1_skills,
		'playerCards',
		['cardsHome', 'cardsSkill'],
		'cardsSkill',
		wide
	),
	def(
		'tdeBasicActionSkills',
		'the-dream-eaters-basic-action-skills',
		m.widget_tde_basic_action_skills,
		'playerCards',
		['cardsHome', 'cardsSkill'],
		'cardsSkill',
		wide
	),
	def(
		'ptcLevelZeroClassSkills',
		'the-path-to-carcosa-level-0-class-skills',
		m.widget_ptc_level0_class_skills,
		'playerCards',
		['cardsHome', 'cardsSkill'],
		'cardsSkill',
		wide
	),
	def(
		'synergyCards',
		'synergy-cards',
		m.widget_synergy_cards,
		'playerCards',
		['cardsHome', 'cardsTraits'],
		'cardsTraits',
		wide
	),
	def(
		'passiveBoostAssets',
		'passive-stat-boost-asset-usage',
		m.widget_passive_boost_assets,
		'playerCards',
		['cardsHome', 'cardsAsset'],
		'cardsAsset',
		wide
	),
	def(
		'chargeAssets',
		'uses-charge-asset-usage',
		m.widget_uses_charge_asset_usage,
		'playerCards',
		['cardsHome', 'cardsAsset'],
		'cardsAsset',
		wide
	),
	def(
		'secretAssets',
		'uses-secret-asset-usage',
		m.widget_uses_secret_asset_usage,
		'playerCards',
		['cardsHome', 'cardsAsset'],
		'cardsAsset',
		wide
	),
	def(
		'ammoAssets',
		'uses-ammo-asset-usage',
		m.widget_uses_ammo_asset_usage,
		'playerCards',
		['cardsHome', 'cardsAsset'],
		'cardsAsset',
		wide
	),
	def(
		'supplyAssets',
		'uses-supply-asset-usage',
		m.widget_uses_supply_asset_usage,
		'playerCards',
		['cardsHome', 'cardsAsset'],
		'cardsAsset',
		wide
	),
	def(
		'maskCards',
		'masks',
		m.widget_mask_cards,
		'playerCards',
		['cardsHome', 'cardsAsset'],
		'cardsAsset',
		wide
	),
	def(
		'xpCards',
		'xp-cards',
		m.widget_xp_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'revisedCoreUpgrades',
		'core-set-upgrades-in-other-products-usage',
		m.widget_core_set_upgrades_in_other_products,
		'playerCards',
		['cardsHome', 'cardsExtra'],
		'cardsExtra',
		wide
	),
	def(
		'healingCards',
		'healing-card-usage',
		m.widget_healing_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'economyCards',
		'economy-card-usage',
		m.widget_economy_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'resourceGainCards',
		'resource-gaining-card-usage',
		m.widget_resource_gain_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'discountCards',
		'discount-card-usage',
		m.widget_discount_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'blessCurseCards',
		'bless-curse-card-usage',
		m.widget_bless_curse_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'blessedCursedCards',
		'blessed-cursed-trait-card-usage',
		m.widget_blessed_cursed_cards,
		'playerCards',
		['cardsHome', 'cardsExtra'],
		'cardsExtra',
		wide
	),
	def(
		'improvisedCards',
		'improvised-trait-card-usage',
		m.widget_improvised_cards,
		'playerCards',
		['cardsHome', 'cardsTraits'],
		'cardsTraits',
		wide
	),
	def(
		'spellTraitCards',
		'spell-trait-card-usage',
		m.widget_spell_trait_card_usage,
		'playerCards',
		['cardsHome', 'cardsTraits'],
		'cardsTraits',
		wide
	),
	def(
		'illicitTraitCards',
		'illicit-trait-card-usage',
		m.widget_illicit_trait_card_usage,
		'playerCards',
		['cardsHome', 'cardsTraits'],
		'cardsTraits',
		wide
	),
	def(
		'ritualTraitCards',
		'ritual-trait-card-usage',
		m.widget_ritual_trait_card_usage,
		'playerCards',
		['cardsHome', 'cardsTraits'],
		'cardsTraits',
		wide
	),
	def(
		'scienceTraitCards',
		'science-trait-card-usage',
		m.widget_science_trait_card_usage,
		'playerCards',
		['cardsHome', 'cardsTraits'],
		'cardsTraits',
		wide
	),
	def(
		'dreamlandsTraitCards',
		'dreamlands-trait-card-usage',
		m.widget_dreamlands_trait_card_usage,
		'playerCards',
		['cardsHome', 'cardsTraits'],
		'cardsTraits',
		wide
	),
	def(
		'auguryTraitCards',
		'augury-trait-card-usage',
		m.widget_augury_trait_card_usage,
		'playerCards',
		['cardsHome', 'cardsTraits'],
		'cardsTraits',
		wide
	),
	def(
		'blessedTraitCards',
		'blessed-trait-card-usage',
		m.widget_blessed_trait_card_usage,
		'playerCards',
		['cardsHome', 'cardsTraits'],
		'cardsTraits',
		wide
	),
	def(
		'boldTraitCards',
		'bold-trait-card-usage',
		m.widget_bold_trait_card_usage,
		'playerCards',
		['cardsHome', 'cardsTraits'],
		'cardsTraits',
		wide
	),
	def(
		'cursedTraitCards',
		'cursed-trait-card-usage',
		m.widget_cursed_trait_card_usage,
		'playerCards',
		['cardsHome', 'cardsTraits'],
		'cardsTraits',
		wide
	),
	def(
		'fatedTraitCards',
		'fated-trait-card-usage',
		m.widget_fated_trait_card_usage,
		'playerCards',
		['cardsHome', 'cardsTraits'],
		'cardsTraits',
		wide
	),
	def(
		'pactTraitCards',
		'pact-trait-card-usage',
		m.widget_pact_trait_card_usage,
		'playerCards',
		['cardsHome', 'cardsTraits'],
		'cardsTraits',
		wide
	),
	def(
		'policeTraitCards',
		'police-trait-card-usage',
		m.widget_police_trait_card_usage,
		'playerCards',
		['cardsHome', 'cardsTraits'],
		'cardsTraits',
		wide
	),
	def(
		'researchTraitCards',
		'research-trait-card-usage',
		m.widget_research_trait_card_usage,
		'playerCards',
		['cardsHome', 'cardsTraits'],
		'cardsTraits',
		wide
	),
	def(
		'supplyTraitCards',
		'supply-trait-card-usage',
		m.widget_supply_trait_card_usage,
		'playerCards',
		['cardsHome', 'cardsTraits'],
		'cardsTraits',
		wide
	),
	def(
		'lastingEffectCards',
		'lasting-effect-card-usage',
		m.widget_lasting_effect_cards,
		'playerCards',
		['cardsHome', 'cardsExtra'],
		'cardsExtra',
		wide
	),
	def(
		'delayedEffectCards',
		'delayed-effect-card-usage',
		m.widget_delayed_effect_cards,
		'playerCards',
		['cardsHome', 'cardsExtra'],
		'cardsExtra',
		wide
	),
	def(
		'asIfCards',
		'as-if-card-usage',
		m.widget_as_if_cards,
		'playerCards',
		['cardsHome', 'cardsExtra'],
		'cardsExtra',
		wide
	),
	def(
		'enemyLocationControlCards',
		'enemy-location-control-card-usage',
		m.widget_enemy_location_control_cards,
		'playerCards',
		['cardsHome', 'cardsExtra'],
		'cardsExtra',
		wide
	),
	def(
		'enemyAttachmentCards',
		'enemy-attachment-card-usage',
		m.widget_enemy_attachment_cards,
		'playerCards',
		['cardsHome', 'cardsExtra'],
		'cardsExtra',
		wide
	),
	def(
		'locationAttachmentCards',
		'location-attachment-card-usage',
		m.widget_location_attachment_cards,
		'playerCards',
		['cardsHome', 'cardsExtra'],
		'cardsExtra',
		wide
	),
	def(
		'eliminateSelfCards',
		'self-elimination-card-usage',
		m.widget_eliminate_self_cards,
		'playerCards',
		['cardsHome', 'cardsExtra'],
		'cardsExtra',
		wide
	),
	def(
		'itemEvents',
		'item-event-usage',
		m.widget_item_event_usage,
		'playerCards',
		['cardsHome', 'cardsExtra'],
		'cardsExtra',
		wide
	),
	def(
		'spiritAssetSkillCards',
		'spirit-asset-skill-usage',
		m.widget_spirit_asset_skill_usage,
		'playerCards',
		['cardsHome', 'cardsExtra'],
		'cardsExtra',
		wide
	),
	def(
		'trickAssetSkillCards',
		'trick-asset-skill-usage',
		m.widget_trick_asset_skill_usage,
		'playerCards',
		['cardsHome', 'cardsExtra'],
		'cardsExtra',
		wide
	),
	def(
		'favorAssetSkillCards',
		'favor-asset-skill-usage',
		m.widget_favor_asset_skill_usage,
		'playerCards',
		['cardsHome', 'cardsExtra'],
		'cardsExtra',
		wide
	),
	def(
		'gambitCards',
		'gambit-trait-card-usage',
		m.widget_gambit_cards,
		'playerCards',
		['cardsHome', 'cardsTraits'],
		'cardsTraits',
		wide
	),
	def(
		'fortuneCards',
		'fortune-trait-card-usage',
		m.widget_fortune_cards,
		'playerCards',
		['cardsHome', 'cardsTraits'],
		'cardsTraits',
		wide
	),
	def(
		'doomPlayCards',
		'doom-play-card-usage',
		m.widget_doom_play_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'agendaDoomCards',
		'agenda-doom-card-usage',
		m.widget_agenda_doom_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'phaseCards',
		'phase-skipping-repeating-card-usage',
		m.widget_phase_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'treacheryHandlingCards',
		'treachery-handling-card-usage',
		m.widget_treachery_handling_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'tankCards',
		'tanking-archetype-card-usage',
		m.widget_tanking_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'mobilityCards',
		'mobility-archetype-card-usage',
		m.widget_movement_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'chargeSupportCards',
		'uses-charge-support-card-usage',
		m.widget_uses_charge_support_card_usage,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'secretSupportCards',
		'uses-secret-support-card-usage',
		m.widget_uses_secret_support_card_usage,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'ammoSupportCards',
		'uses-ammo-support-card-usage',
		m.widget_uses_ammo_support_card_usage,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'supplySupportCards',
		'uses-supply-support-card-usage',
		m.widget_uses_supply_support_card_usage,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'assetSupportCards',
		'asset-support-card-usage',
		m.widget_asset_support_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'eventSupportCards',
		'event-support-card-usage',
		m.widget_event_support_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'skillSupportCards',
		'skill-support-card-usage',
		m.widget_skill_support_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'thornsCards',
		'thorns-card-usage',
		m.widget_thorns_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'hurtPayoffCards',
		'hurt-payoff-card-usage',
		m.widget_hurt_payoff_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'forbiddenCards',
		'forbidden-card-usage',
		m.widget_forbidden_cards,
		'playerCards',
		['cardsHome', 'cardsKeywords'],
		'cardsKeywords',
		wide
	),
	def(
		'tabooCheaperCards',
		'taboo-cheaper-card-usage',
		m.widget_taboo_cheaper_cards,
		'playerCards',
		['cardsHome', 'cardsExtra'],
		'cardsExtra',
		wide
	),
	def(
		'deadlyWeaknesses',
		'doomed-and-offer-you-cannot-refuse',
		m.widget_deadly_weaknesses,
		'campaignsAndPlayerCards',
		['cardsHome', 'cardsExtra'],
		'cardsExtra',
		wide
	),
	def(
		'tabooCostlierCards',
		'taboo-costlier-card-usage',
		m.widget_taboo_costlier_cards,
		'playerCards',
		['cardsHome', 'cardsExtra'],
		'cardsExtra',
		wide
	),
	def(
		'extraActionCards',
		'extra-action-card-usage',
		m.widget_extra_action_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'drawTriggerCards',
		'draw-trigger-card-usage',
		m.widget_draw_trigger_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'actionCountPayoffCards',
		'many-actions-payoff-card-usage',
		m.widget_action_count_payoff_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'bigHandCards',
		'big-hand-card-usage',
		m.widget_big_hand_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'handDiscardCards',
		'hand-discarding-card-usage',
		m.widget_hand_discard_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'parleyCards',
		'parley-card-usage',
		m.widget_parley_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'sealCards',
		'seal-card-usage',
		m.widget_seal_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'tokenCancelCards',
		'token-canceling-ignoring-card-usage',
		m.widget_token_cancel_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'tokenRevealCards',
		'token-revealing-card-usage',
		m.widget_token_reveal_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'effectCancelCards',
		'effect-canceling-ignoring-card-usage',
		m.widget_effect_cancel_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'deckSearchCards',
		'deck-search-card-usage',
		m.widget_deck_search_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'deckDrawCards',
		'investigator-deck-draw-card-usage',
		m.widget_deck_draw_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'encounterDeckLookCards',
		'encounter-deck-look-card-usage',
		m.widget_encounter_deck_look_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'difficultyReductionCards',
		'shroud-difficulty-reduction-card-usage',
		m.widget_shroud_difficulty_reduction_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'succeedByCards',
		'succeed-by-card-usage',
		m.widget_succeed_by_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'precisionCards',
		'precision-card-usage',
		m.widget_precision_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'evadePayoffCards',
		'evade-payoff-card-usage',
		m.widget_evade_payoff_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'damageCards',
		'non-fight-damage-card-usage',
		m.widget_damage_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'failBenefitCards',
		'fail-benefit-card-usage',
		m.widget_fail_benefit_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'evidenceCards',
		'uses-evidence-card-usage',
		m.widget_uses_evidence_card_usage,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'firearmSupportCards',
		'firearm-support-card-usage',
		m.widget_firearm_support_cards,
		'playerCards',
		['cardsHome', 'cardsFunction'],
		'cardsFunction',
		wide
	),
	def(
		'specialistCards',
		'specialist-cards',
		m.widget_specialist_cards,
		'playerCards',
		['cardsHome', 'cardsExtra', 'cardClassDetail'],
		'cardsExtra',
		wide
	),
	...ILLUSTRATORS.map(({ id, slug, name }) => usage(id, slug, () => name, 'cardsIllustrator')),
	// A class page's cards by how far an investigator has to reach for them.
	def(
		'classLevel0Cards',
		'level-0-card-usage',
		m.widget_class_level0_cards,
		'playerCards',
		['cardClassDetail'],
		'cardClassDetail',
		{ ...wide, classLabel: m.widget_class_level0_cards_class }
	),
	def(
		'classLevel1To2Cards',
		'level-1-2-card-usage',
		m.widget_class_level1_to2_cards,
		'playerCards',
		['cardClassDetail'],
		'cardClassDetail',
		{ ...wide, classLabel: m.widget_class_level1_to2_cards_class }
	),
	def(
		'classLevel3To5Cards',
		'level-3-5-card-usage',
		m.widget_class_level3_to5_cards,
		'playerCards',
		['cardClassDetail'],
		'cardClassDetail',
		{ ...wide, classLabel: m.widget_class_level3_to5_cards_class }
	),
	def(
		'multiClassCards',
		'multi-class-card-usage',
		m.widget_multi_class_cards,
		'playerCards',
		['cardsMultiClass'],
		'cardsMultiClass',
		wide
	),
	def(
		'circleUndoneMultiClass',
		'the-circle-undone-multi-class-assets',
		m.widget_circle_undone_multi_class,
		'playerCards',
		['cardsMultiClass'],
		'cardsMultiClass',
		wide
	),
	def(
		'multiClassAccess',
		'multi-class-card-access',
		m.widget_multi_class_access,
		'playerCards',
		['cardsMultiClass'],
		'cardsMultiClass',
		wide
	),
	def(
		'skillCards',
		'skill-usage',
		m.widget_skill_cards,
		'playerCards',
		['cardsHome', 'cardsSkill'],
		'cardsSkill',
		wide
	),
	def(
		'researchedCards',
		'researched-card-usage',
		m.widget_researched_cards,
		'playerCards',
		['cardsHome', 'cardsKeywords'],
		'cardsKeywords',
		wide
	),
	def(
		'exileCards',
		'exile-card-usage',
		m.widget_exile_cards,
		'playerCards',
		['cardsHome', 'cardsKeywords'],
		'cardsKeywords',
		wide
	),
	def(
		'myriadCards',
		'myriad-card-usage',
		m.widget_myriad_cards,
		'playerCards',
		['cardsHome', 'cardsKeywords'],
		'cardsKeywords',
		wide
	),
	def(
		'bondedSearchingCards',
		'bonded-searching-card-usage',
		m.widget_bonded_searching_cards,
		'playerCards',
		['cardsHome', 'cardsKeywords'],
		'cardsKeywords',
		wide
	),
	def(
		'customizableCards',
		'customizable-cards',
		m.widget_customizable_cards,
		'playerCards',
		['cardsHome', 'cardsKeywords'],
		'cardsKeywords',
		wide
	),
	def(
		'coreNeutralL0',
		'level-0-core-set-neutral-cards',
		m.widget_core_neutral_l0,
		'playerCards',
		['cardsHome', 'cardsCore'],
		'cardsCore',
		wide
	),
	def(
		'charismaRelic',
		'charisma-relic-hunter',
		m.widget_charisma_relic,
		'playerCards',
		['cardsHome', 'cardsCore'],
		'cardsCore',
		wide
	),
	def(
		'desperateCards',
		'desperate-skills',
		m.widget_desperate_cards,
		'playerCards',
		['cardsHome', 'cardsSkill'],
		'cardsSkill'
	),
	def(
		'innateCards',
		'innate-skills',
		m.widget_innate_cards,
		'playerCards',
		['cardsHome', 'cardsSkill'],
		'cardsSkill'
	),
	def(
		'coreNeutralSkillUpgrades',
		'core-set-neutral-skill-upgrades',
		m.widget_core_set_neutral_skill_upgrades,
		'playerCards',
		['cardsHome', 'cardsCore', 'cardsSkill'],
		'cardsSkill'
	),
	def(
		'coreAlliesL0',
		'level-0-core-set-allies',
		m.widget_core_allies_l0,
		'playerCards',
		['cardsHome', 'cardsCore'],
		'cardsCore',
		wide
	),
	def(
		'coreTalents',
		'core-set-talents',
		m.widget_core_talents,
		'playerCards',
		['cardsHome', 'cardsCore'],
		'cardsCore',
		wide
	),
	def(
		'coreTalents2026',
		'core-set-2026-talents',
		m.widget_core_talents_2026,
		'playerCards',
		['cardsHome', 'cardsCore'],
		'cardsCore',
		wide
	),
	def(
		'magnifyingGlass',
		'magnifying-glass',
		m.widget_magnifying_glass,
		'playerCards',
		['cardClassDetail'],
		'cardClassDetail',
		wide
	),
	def(
		'milanDorothy',
		'milan-christopher-dorothy-simmons',
		m.widget_milan_dorothy,
		'playerCards',
		['cardClassDetail'],
		'cardClassDetail',
		wide
	),
	def(
		'rogueStaples',
		'lucky-cigarette-case-pickpocketing',
		m.widget_rogue_staples,
		'playerCards',
		['cardClassDetail'],
		'cardClassDetail',
		wide
	),
	def(
		'shrivellingCosmicFlame',
		'shrivelling-cosmic-flame',
		m.widget_shrivelling_cosmic_flame,
		'playerCards',
		['cardClassDetail'],
		'cardClassDetail',
		wide
	),
	def(
		'wardArcaneInitiate',
		'ward-of-protection-arcane-initiate',
		m.widget_ward_arcane_initiate,
		'playerCards',
		['cardClassDetail'],
		'cardClassDetail',
		wide
	),
	def(
		'survivorStaples',
		'lucky-look-what-i-found',
		m.widget_survivor_staples,
		'playerCards',
		['cardClassDetail'],
		'cardClassDetail',
		wide
	),
	def(
		'viciousBlowDeduction',
		'vicious-blow-deduction',
		m.widget_vicious_blow_deduction,
		'playerCards',
		['cardsHome', 'cardsCore'],
		'cardsCore'
	),
	def(
		'coreSetNeutralSkills',
		'core-set-neutral-skills',
		m.widget_core_set_neutral_skills,
		'playerCards',
		['cardsHome', 'cardsCore', 'cardsSkill'],
		'cardsSkill'
	),

	def(
		'cardStaples',
		'most-used-by-type',
		m.widget_card_staples,
		'playerCards',
		CARD_PAGES,
		'cardsHome',
		{
			...wide,
			classLabel: m.widget_card_staples_class,
			config: [{ kind: 'count', fallback: 5, choices: [5, 10] }]
		}
	),
	def(
		'cardsByCost',
		'most-used-by-cost',
		m.widget_most_used_by_cost,
		'playerCards',
		CARD_PAGES,
		'cardClassDetail',
		{
			...wide,
			classLabel: m.widget_most_used_class_cards_by_cost,
			config: [{ kind: 'count', fallback: 5, choices: [5, 10] }]
		}
	),
	ranking('assetsByClass', 'most-used-assets-by-class', m.widget_assets_by_class, 'cardsAsset'),
	ranking('alliesByClass', 'most-used-allies-by-class', m.widget_allies_by_class, 'cardsAsset'),
	ranking('assetsByCost', 'most-used-assets-by-cost', m.widget_assets_by_cost, 'cardsAsset'),
	usage('weaponAssets', 'weapon-asset-usage', m.widget_weapon_assets, 'cardsAsset'),
	usage('firearmAssets', 'firearm-asset-usage', m.widget_firearm_assets, 'cardsAsset'),
	usage('meleeAssets', 'melee-asset-usage', m.widget_melee_assets, 'cardsAsset'),
	usage('toolAssets', 'tool-asset-usage', m.widget_tool_assets, 'cardsAsset'),
	usage('spellAssets', 'spell-asset-usage', m.widget_spell_assets, 'cardsAsset'),
	usage(
		'spellActionAssets',
		'spell-action-asset-usage',
		m.widget_spell_action_assets,
		'cardsAsset'
	),
	usage('tomeAssets', 'tome-asset-usage', m.widget_tome_assets, 'cardsAsset'),
	usage('relicAssets', 'relic-asset-usage', m.widget_relic_assets, 'cardsAsset'),
	usage('creatureAssets', 'creature-asset-usage', m.widget_creature_assets, 'cardsAsset'),
	usage('armorAssets', 'armor-asset-usage', m.widget_armor_asset_usage, 'cardsAsset'),
	usage('charmAssets', 'charm-asset-usage', m.widget_charm_asset_usage, 'cardsAsset'),
	usage('clothingAssets', 'clothing-asset-usage', m.widget_clothing_asset_usage, 'cardsAsset'),
	usage('conditionAssets', 'condition-asset-usage', m.widget_condition_asset_usage, 'cardsAsset'),
	usage(
		'connectionAssets',
		'connection-asset-usage',
		m.widget_connection_asset_usage,
		'cardsAsset'
	),
	usage('criminalAssets', 'criminal-asset-usage', m.widget_criminal_asset_usage, 'cardsAsset'),
	usage(
		'dreamlandsAssets',
		'dreamlands-asset-usage',
		m.widget_dreamlands_asset_usage,
		'cardsAsset'
	),
	usage('illicitAssets', 'illicit-asset-usage', m.widget_illicit_asset_usage, 'cardsAsset'),
	usage('itemAssets', 'item-asset-usage', m.widget_item_asset_usage, 'cardsAsset'),
	usage(
		'miskatonicAssets',
		'miskatonic-asset-usage',
		m.widget_miskatonic_asset_usage,
		'cardsAsset'
	),
	usage('occultAssets', 'occult-asset-usage', m.widget_occult_asset_usage, 'cardsAsset'),
	usage('rangedAssets', 'ranged-asset-usage', m.widget_ranged_asset_usage, 'cardsAsset'),
	usage('ritualAssets', 'ritual-asset-usage', m.widget_ritual_asset_usage, 'cardsAsset'),
	usage('scienceAssets', 'science-asset-usage', m.widget_science_asset_usage, 'cardsAsset'),
	usage('handAssets', 'hand-slot-asset-usage', m.widget_hand_slot_asset_usage, 'cardsAsset'),
	usage(
		'twoHandedAssets',
		'two-handed-slot-asset-usage',
		m.widget_two_handed_slot_asset_usage,
		'cardsAsset'
	),
	usage('arcaneAssets', 'arcane-slot-asset-usage', m.widget_arcane_slot_asset_usage, 'cardsAsset'),
	usage('allyAssets', 'ally-slot-asset-usage', m.widget_ally_slot_asset_usage, 'cardsAsset'),
	usage(
		'accessoryAssets',
		'accessory-slot-asset-usage',
		m.widget_accessory_slot_asset_usage,
		'cardsAsset'
	),
	usage('bodyAssets', 'body-slot-asset-usage', m.widget_body_slot_asset_usage, 'cardsAsset'),
	usage('footwearAssets', 'footwear-asset-usage', m.widget_footwear_assets, 'cardsAsset'),
	usage('talentAssets', 'talent-asset-usage', m.widget_talent_asset_usage, 'cardsAsset'),
	usage('resourceTalents', 'resource-to-stats-talents', m.widget_resource_talents, 'cardsAsset'),
	usage('composureAssets', 'composure-asset-usage', m.widget_composure_asset_usage, 'cardsAsset'),
	usage(
		'patronAllies',
		'patron-ally-slot-asset-usage',
		m.widget_patron_ally_slot_asset_usage,
		'cardsAsset'
	),
	usage(
		'wayfarerAllies',
		'wayfarer-ally-slot-asset-usage',
		m.widget_wayfarer_ally_slot_asset_usage,
		'cardsAsset'
	),
	usage(
		'witchAllies',
		'witch-ally-slot-asset-usage',
		m.widget_witch_ally_slot_asset_usage,
		'cardsAsset'
	),
	usage(
		'summonAllies',
		'summon-ally-slot-asset-usage',
		m.widget_summon_ally_slot_asset_usage,
		'cardsAsset'
	),
	usage(
		'sorcererAllies',
		'sorcerer-ally-slot-asset-usage',
		m.widget_sorcerer_ally_slot_asset_usage,
		'cardsAsset'
	),
	ranking('eventsByClass', 'most-used-events-by-class', m.widget_events_by_class, 'cardsEvent'),
	ranking(
		'fastEventsByClass',
		'most-used-fast-events-by-class',
		m.widget_most_used_fast_events_by_class,
		'cardsEvent'
	),
	ranking('eventsByCost', 'most-used-events-by-cost', m.widget_events_by_cost, 'cardsEvent'),
	usage('tacticEvents', 'tactic-event-usage', m.widget_tactic_events, 'cardsEvent'),
	usage('insightEvents', 'insight-event-usage', m.widget_insight_events, 'cardsEvent'),
	usage('trickEvents', 'trick-event-usage', m.widget_trick_events, 'cardsEvent'),
	usage('spiritEvents', 'spirit-event-usage', m.widget_spirit_events, 'cardsEvent'),
	usage('dilemmaEvents', 'dilemmas', m.widget_dilemma_events, 'cardsEvent'),
	usage('boldFatedEvents', 'bold-fated-event-usage', m.widget_bold_fated_events, 'cardsEvent'),
	usage('doubleEvents', 'double-event-usage', m.widget_double_events, 'cardsEvent'),
	usage('paradoxEvents', 'paradox-event-usage', m.widget_paradox_event_usage, 'cardsEvent'),
	usage('trapEvents', 'trap-event-usage', m.widget_trap_event_usage, 'cardsEvent'),
	usage('upgradeEvents', 'upgrade-event-usage', m.widget_upgrade_event_usage, 'cardsEvent'),
	usage('spellEvents', 'spell-event-usage', m.widget_spell_event_usage, 'cardsEvent'),
	usage(
		'spellActionEvents',
		'fight-investigate-evade-spell-event-usage',
		m.widget_fight_investigate_evade_spell_event_usage,
		'cardsEvent'
	),
	usage('fortuneEvents', 'fortune-event-usage', m.widget_fortune_event_usage, 'cardsEvent'),
	usage('gambitEvents', 'gambit-event-usage', m.widget_gambit_event_usage, 'cardsEvent'),
	usage('illicitEvents', 'illicit-event-usage', m.widget_illicit_event_usage, 'cardsEvent'),
	usage('ritualEvents', 'ritual-event-usage', m.widget_ritual_event_usage, 'cardsEvent'),
	usage('scienceEvents', 'science-event-usage', m.widget_science_event_usage, 'cardsEvent'),
	usage(
		'dreamlandsEvents',
		'dreamlands-event-usage',
		m.widget_dreamlands_event_usage,
		'cardsEvent'
	),
	usage('favorEvents', 'favor-event-usage', m.widget_favor_event_usage, 'cardsEvent'),
	usage('serviceEvents', 'service-event-usage', m.widget_service_event_usage, 'cardsEvent'),
	usage('fastEvents', 'fast-event-usage', m.widget_fast_events, 'cardsEvent'),
	usage('fightEvents', 'fight-event-usage', m.widget_fight_events, 'cardsEvent'),
	usage('evadeEvents', 'evade-event-usage', m.widget_evade_events, 'cardsEvent'),
	usage('investigateEvents', 'investigate-event-usage', m.widget_investigate_events, 'cardsEvent'),
	usage('parleyEvents', 'parley-event-usage', m.widget_parley_events, 'cardsEvent'),
	ranking('skillsByClass', 'most-used-skills-by-class', m.widget_skills_by_class, 'cardsSkill'),
	usage('practicedSkills', 'practiced-skill-usage', m.widget_practiced_skills, 'cardsSkill'),
	usage('innateSkills', 'innate-skill-usage', m.widget_innate_skills, 'cardsSkill'),
	usage('developedSkills', 'developed-skill-usage', m.widget_developed_skills, 'cardsSkill'),
	usage('fortuneSkills', 'fortune-skill-usage', m.widget_fortune_skills, 'cardsSkill'),
	usage('gambitSkills', 'gambit-skill-usage', m.widget_gambit_skills, 'cardsSkill'),
	usage('expertSkills', 'expert-skill-usage', m.widget_expert_skills, 'cardsSkill'),
	usage('spellSkills', 'spell-skill-usage', m.widget_spell_skill_usage, 'cardsSkill'),
	def(
		'cardSlots',
		'most-used-assets-by-slot',
		m.widget_card_slots,
		'playerCards',
		[...CARD_PAGES, 'cardsAsset'],
		'cardsHome',
		{
			...wide,
			classLabel: m.widget_card_slots_class
		}
	),
	def(
		'xpSpending',
		'xp-spending',
		m.widget_xp_spending,
		'playerCards',
		['cardsHome', 'cardsLevels'],
		'cardsLevels'
	),
	def(
		'basicWeaknesses',
		'basic-weaknesses-drawn',
		m.widget_basic_weaknesses,
		'playerCards',
		['cardsHome'],
		'cardsHome',
		wide
	),

	def(
		'investigatorCareer',
		'investigator-career',
		m.widget_investigator_career,
		'investigators',
		[...INVESTIGATOR_PAGES, 'home'],
		'investigatorsHome',
		{
			...wide,
			classLabel: m.widget_investigator_career_class
		}
	),
	def(
		'investigatorUsage',
		'investigator-usage',
		m.widget_investigator_usage,
		'investigators',
		['home', ...INVESTIGATOR_PAGES],
		'investigatorsHome',
		{
			...wide,
			classLabel: m.widget_investigator_usage_class
		}
	),
	def(
		'investigatorDeathInsanity',
		'death-and-insanity',
		m.widget_investigator_death_insanity,
		'campaignsAndInvestigators',
		[...INVESTIGATOR_PAGES, 'investigatorDetail'],
		'investigatorsHome'
	),
	def(
		'investigatorTrauma',
		'trauma',
		m.widget_investigator_trauma,
		'campaignsAndInvestigators',
		[...INVESTIGATOR_PAGES, 'investigatorDetail'],
		'investigatorsHome'
	),
	def(
		'investigatorEpicCampaignMode',
		'epic-campaign-mode',
		m.widget_investigator_epic_campaign_mode,
		'campaignsAndInvestigators',
		['investigatorDetail'],
		'investigatorDetail',
		wide
	),
	def(
		'cardInvestigators',
		'investigators',
		m.widget_card_investigators,
		'playerCards',
		['cardDetail'],
		'cardDetail',
		wide
	),
	def('cardPlayers', 'players', m.widget_card_players, 'playerCards', ['cardDetail'], 'cardDetail'),
	def('cardDecks', 'decks', m.widget_card_decks, 'playerCards', ['cardDetail'], 'cardDetail'),
	def(
		'cardDifficulty',
		'by-difficulty',
		m.widget_card_difficulty,
		'playerCards',
		['cardDetail'],
		'cardDetail'
	),
	def(
		'cardRemoval',
		'kept-or-removed',
		m.widget_card_removal,
		'playerCards',
		['cardDetail'],
		'cardDetail'
	),
	def(
		'cardPurchase',
		'when-bought',
		m.widget_card_purchase,
		'playerCards',
		['cardDetail'],
		'cardDetail'
	),
	def(
		'investigatorVersions',
		'versions-played',
		m.widget_investigator_versions,
		'investigators',
		['investigatorDetail'],
		'investigatorDetail'
	),
	def(
		'investigatorHeader',
		'investigator',
		m.widget_investigator_header,
		'investigators',
		['investigatorDetail'],
		'investigatorDetail',
		wide
	),
	def(
		'investigatorDecks',
		'decks-played',
		m.widget_investigator_decks,
		'investigators',
		['investigatorDetail'],
		'investigatorDetail',
		wide
	),
	def(
		'investigatorFavoriteCards',
		'most-used-cards',
		m.widget_investigator_favorite_cards,
		'playerCards',
		['investigatorDetail'],
		'investigatorDetail',
		{ ...wide, config: [{ kind: 'count', fallback: 5, choices: [5, 10] }] }
	),
	def(
		'investigatorUpgradedCards',
		'most-used-upgraded-cards',
		m.widget_investigator_upgraded_cards,
		'playerCards',
		['investigatorDetail'],
		'investigatorDetail',
		{ ...wide, config: [{ kind: 'count', fallback: 5, choices: [5, 10] }] }
	),
	def(
		'investigatorSpecialists',
		'specialist-card-usage',
		m.widget_specialist_usage,
		'playerCards',
		['investigatorDetail'],
		'investigatorDetail',
		wide
	)
];
