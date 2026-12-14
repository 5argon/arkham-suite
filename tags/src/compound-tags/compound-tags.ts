import { CompoundTagBase } from "../base.js";
import { BasicAction } from "../kohaku.js";
import {
  TagTypeTestInitiate,
  TagTypeUsesSupport,
  TagTypeControl,
  TagTypeActionActivate,
  TagTypeActionAdditional,
  TagTypeActionBold,
  TagTypeActionSupport,
  TagTypeAoo,
  TagTypeAttach,
  TagTypeAuto,
  TagTypeBuffAssetStats,
  TagTypeBuffCannot,
  TagTypeBuffInvestigatorStats,
  TagTypeCampaign,
  TagTypeCancel,
  TagTypeIgnore,
  TagTypeChaosBag,
  TagTypeChaosDownside,
  TagTypeChaosEffect,
  TagTypeChaosPredict,
  TagTypeChaosReveal,
  TagTypeChaosSeal,
  TagTypeChaosTokenPool,
  TagTypeClueAdditional,
  TagTypeClueDiscover,
  TagTypeCluePlace,
  TagTypeCommit,
  TagTypeCondition,
  TagTypeCostAction,
  TagTypeCostDiscount,
  TagTypeCostFree,
  TagTypeCostOther,
  TagTypeCostReaction,
  TagTypeDamage,
  TagTypeDeckDiscard,
  TagTypeDeckDraw,
  TagTypeDeckLook,
  TagTypeDeckSearch,
  TagTypeDeckShuffle,
  TagTypeDiscardFromPlay,
  TagTypeDiscardPile,
  TagTypeDoom,
  TagTypeDream,
  TagTypeEncounter,
  TagTypeEnemyDebuff,
  TagTypeEnemyEngage,
  TagTypeEnemyMitigation,
  TagTypeEnemyRestriction,
  TagTypeEnemyValue,
  TagTypeExile,
  TagTypeGainKeyword,
  TagTypeGainResource,
  TagTypeHandSize,
  TagTypeHeal,
  TagTypeKeyword,
  TagTypeLocationConnecting,
  TagTypeLocationMove,
  TagTypeLocationProperty,
  TagTypeLocationShroud,
  TagTypeLocationYour,
  TagTypeMulticlass,
  TagTypePhase,
  TagTypePlayArea,
  TagTypeReady,
  TagTypeRecursion,
  TagTypeRemote,
  TagTypeSkillCommit,
  TagTypeSkillTestCondition,
  TagTypeSkillValue,
  TagTypeSkillValueSource,
  TagTypeSlotAdditional,
  TagTypeSlotConvert,
  TagTypeSlotIgnore,
  TagTypeSlotShare,
  TagTypeStatsModAddStat,
  TagTypeStatsModBoostInTest,
  TagTypeStatsModBoostLasting,
  TagTypeStatsModBoostPassive,
  TagTypeStatsModUseInstead,
  TagTypeTank,
  TagTypeTestDifficulty,
  TagTypeTestMisc,
  TagTypeTestRepeat,
  TagTypeTimingAfter,
  TagTypeTimingSkill,
  TagTypeTimingWhen,
  TagTypeTraitSupport,
  TagTypeUsesAccumulate,
  TagTypeUsesStarting,
  TagTypeVictory,
  TagTypeTimingPhaseSequence,
} from "../tags/index.js";

export enum CompoundTagType {
  Thorns = "c-thorns",
  DiscardSelf = "c-discard-self",
  Support = "c-support",
  ClueTech = "c-clue-tech",
  DifficultyReduction = "c-difficulty-reduction",
  SpendResource = "c-spend-resource",
  AttackMitigation = "c-attack-mitigation",
  SucceedBy = "c-succeed-by",
  FailBy = "c-fail-by",
  Investigate = "c-investigate",
  IntoPlayCheat = "c-into-play-cheat",
  BoldAction = "c-bold-action",
  ChaosTokenControl = "c-chaos-token-control",
  BlessCurseBag = "c-bless-curse-bag",
  BigMoney = "c-big-money",
  EvasionPackage = "c-evasion-package",
  ProtectorTank = "c-protector-tank",
  FailForward = "c-fail-forward",
  DiscardPileValue = "c-discard-pile-value",
  ActionCompression = "c-action-compression",
  HealthSafety = "c-health-safety",
  SanitySafety = "c-sanity-safety",
  TomeSupport = "c-tome-support",
  SpellSupport = "c-spell-support",
  RelicSupport = "c-relic-support",
  WeaponSupport = "c-weapon-support",
  AllySupport = "c-ally-support",
  AllyHealing = "c-ally-healing",
  PassiveBoost = "c-passive-boost",
  Cancel = "c-cancel",
  EnemyMitigation = "c-enemy-mitigation",
  AreaDamage = "c-area-damage",
  EfficientDamage = "c-efficient-damage",
  TestlessDamage = "c-testless-damage",
  Search = "c-search",
  Economy = "c-economy",
  GainResource = "c-gain-resource",
  NeedsEnemy = "c-needs-enemy",
  NeedsClue = "c-needs-clue",
  NeedsAsset = "c-needs-asset",
  TestAction = "c-test-action",
  TestInitiate = "c-test-initiate",
  DiscoverClue = "c-discover-clue",
  DiscardsItself = "c-discards-itself",
  YourLocation = "c-your-location",
  ClueOnLocation = "c-clue-on-location",
  OffStatCombat = "c-off-stat-combat",
  OffStatInvestigation = "c-off-stat-investigation",
  ExtraActions = "c-extra-actions",
  ActionUsesCost = "c-action-uses-cost",
  RemoteClue = "c-remote-clue",
  MultiEnemy = "c-multi-enemy",
  CombatBoost = "c-combat-boost",
  AgilityBoost = "c-agility-boost",
  IntellectBoost = "c-intellect-boost",
  WillpowerBoost = "c-willpower-boost",
  SkillValueBoost = "c-skill-value-boost",
  Draw = "c-draw",
  BigHand = "c-big-hand",
  SmallHand = "c-small-hand",
  Commit = "c-commit",
  TreacheryHandling = "c-treachery-handling",
  EncounterDeck = "c-encounter-deck",
  ChaosTokenDownside = "c-chaos-token-downside",
  DoomAdding = "c-doom-adding",
  SelfHarmDamage = "c-self-harm-damage",
  SelfHarmHorror = "c-self-harm-horror",
  HealDamage = "c-heal-damage",
  HealHorror = "c-heal-horror",
  ConditionalPassiveBoost = "c-conditional-passive-boost",
  Exhausts = "c-exhausts",
  PlayerDeckLook = "c-player-deck-look",
  KeywordSuppression = "c-keyword-suppression",
  AdditionalSlot = "c-additional-slot",
  EfficientClue = "c-efficient-clue",
  EvadePayoff = "c-evade-payoff",
  EnemyNerf = "c-enemy-nerf",
  Engagement = "c-engagement",
  Mobility = "c-mobility",
  CrossDeck = "c-cross-deck",
  SlotTech = "c-slot-tech",
  VictoryDisplay = "c-victory-display",
  Seal = "c-seal",
  DoomControl = "c-doom-control",
  Bless = "c-bless",
  Curse = "c-curse",
  DoomPlay = "c-doom-play",
  CancelEffect = "c-cancel-effect",
  IgnoreEffect = "c-ignore-effect",
  IgnoreToken = "c-ignore-token",
  TokenReveal = "c-token-reveal",
  Evidence = "c-evidence",
  DeckProgression = "c-deck-progression",
  Precision = "c-precision",
  AutomaticDamage = "c-automatic-damage",
  Dreaming = "c-dreaming",
  DeckSearch = "c-deck-search",
  Parley = "c-parley",
  Uses = "c-uses",
  NearDeath = "c-near-death",
  Testless = "c-testless",
  EvadeConsequence = "c-evade-consequence",
  ClueConsequence = "c-clue-consequence",
  LeavesPlay = "c-leaves-play",
  AgendaDoom = "c-agenda-doom",
}

/**
 * Tags that put a card's result on a skill test: skill test timing, "if successful", an amount succeeded
 * or failed by, or a trigger waiting on a test's result. Testless and Testless Damage leave such a card
 * out.
 */
const onATest = [
  ...Object.values(TagTypeTimingSkill),
  ...Object.values(TagTypeSkillTestCondition),
  ...Object.values(TagTypeSkillValue),
  TagTypeStatsModAddStat.StatsModAddStat,
  TagTypeTimingAfter.TimingAfterEvadeEnemy,
  TagTypeTimingAfter.TimingAfterSuccessfullyEvadeEnemy,
  TagTypeTimingAfter.TimingAfterFailSkillTest,
  TagTypeTimingAfter.TimingAfterSuccessfullyInvestigate,
  TagTypeTimingWhen.TimingWhenWouldFailTest,
];

const registry: CompoundTagBase[] = [];
/** Register a compound so `compoundTags` lists it in definition order. */
function defineCompound(def: CompoundTagBase): CompoundTagBase {
  registry.push(def);
  return def;
}

export const compoundTagSucceedBy = defineCompound({
  type: CompoundTagType.SucceedBy,
  tags: [
    TagTypeSkillValue.SkillValueSucceedByDynamic,
    TagTypeSkillValue.SkillValueSucceedByOrMore,
    TagTypeSkillValue.SkillValueSucceedByExactly,
    { type: TagTypeSkillValue.SkillValueMarginAdjust, unless: { on: "fail" } },
  ],
});

export const compoundTagFailBy = defineCompound({
  type: CompoundTagType.FailBy,
  tags: [
    TagTypeSkillValue.SkillValueFailByDynamic,
    TagTypeSkillValue.SkillValueFailByOrLess,
    TagTypeSkillValue.SkillValueFailByOrMore,
    TagTypeSkillValue.SkillValueFailByExactly,
    { type: TagTypeSkillValue.SkillValueMarginAdjust, unless: { on: "success" } },
  ],
});

export const compoundTagAttackMitigation = defineCompound({
  type: CompoundTagType.AttackMitigation,
  tags: [
    TagTypeCancel.CancelAttack,
    TagTypeBuffCannot.CannotAttackYou,
    TagTypeEnemyDebuff.EnemyCannotAttack,
    TagTypeDamage.DamageRedirectAttack,
  ],
});

/**
 * Thorns: hurt an enemy BACK for attacking — damage to the attacker (Guard Dog,
 * Daniela Reyes, Hypnotic Gaze) or an attack aimed at it (Counterpunch, Survival Knife,
 * Service Revolver). A plain "after an enemy attacks you" trigger with some other payoff
 * (Blood Will Have Blood's draw, Lesson Learned's clue) is not thorns.
 */
export const compoundTagThorns = defineCompound({
  type: CompoundTagType.Thorns,
  tags: [
    TagTypeDamage.DamageToAttackingEnemy,
    TagTypeEnemyRestriction.EnemyTargetAttacking,
  ],
});

/**
 * Self-discard: the card DELIBERATELY discards itself as an act/cost (an ability, not
 * running out of uses) — Beat Cop's "Discard Beat Cop: …", or the TDC cycle discarding
 * itself from hand to use its ability (Anchor Chain). Distinct from
 * discard-from-play-self-no-uses (a consumable depleting), which is NOT self-discard.
 */
export const compoundTagDiscardSelf = defineCompound({
  type: CompoundTagType.DiscardSelf,
  tags: [
    TagTypeCostFree.CostFreeDiscardSelf,
    TagTypeCostReaction.CostReactionDiscardSelf,
    TagTypeCostAction.CostActionDiscardSelf,
    { type: TagTypeActionActivate.ActionActivateFromHand, where: { discardInstead: true } },
  ],
});

/**
 * Investigate payoff: a PERSISTENT trigger that rewards you AFTER any successful
 * investigation — fires off investigations you make with OTHER cards, not its own action
 * (Dr. Milan Christopher, Scavenging, Vault of Knowledge: "[reaction] After you
 * successfully investigate: …"). Deliberately narrow:
 *   - NOT a passive boost while investigating (Magnifying Glass, Newspaper) — that is just
 *     a conditional/passive boost.
 *   - NOT a card whose OWN investigate has a success rider (Rite of Seeking, Winging It,
 *     Pilfer, Clairvoyance) — that is skill-test-condition-successful + Efficient Clue,
 *     because the effect is tied to that one investigation.
 */
export const compoundTagInvestigate = defineCompound({
  type: CompoundTagType.Investigate,
  tags: [
    TagTypeTimingAfter.TimingAfterSuccessfullyInvestigate,
    TagTypeTimingAfter.TimingAfterDiscoverClue,
  ],
});

/**
 * Any tags that suggests you can help out other investigators
 * are collected in this compound tag: drawing, searching, healing, moving them, giving them resources
 * or actions, committing to their tests and taking hits for them. Healing only your own cards ("an
 * Ally asset you control", Extra Rations) is not.
 */
export const compoundTagSupport = defineCompound({
  type: CompoundTagType.Support,
  tags: [
    TagTypeDeckDraw.DeckDrawInvestigator,
    { type: TagTypeDeckSearch.DeckSearchInvestigator, unless: { yours: true } },
    TagTypeDeckLook.DeckLookInvestigator,
    TagTypeHeal.HealDamageInvestigator,
    TagTypeHeal.HealHorrorInvestigator,
    { type: TagTypeHeal.HealDamageAlly, unless: { yours: true } },
    { type: TagTypeHeal.HealHorrorAlly, unless: { yours: true } },
    // A committed skill whose effect benefits the PERFORMING investigator (may be another
    // player) is true support — Survival Instinct moves the evading investigator;
    // Eureka!/Take Heart give the performer cards/resources (commit-benefits-performer).
    TagTypeLocationMove.LocationMoveInvestigatorPerformer,
    TagTypeCommit.CommitBenefitsPerformer,
    // moving an investigator you choose (Shortcut), and giving one an action (Guidance, Lifeline)
    TagTypeLocationMove.LocationMoveInvestigatorAny,
    { type: TagTypeActionAdditional.ActionAdditional, where: { target: "investigator" } },
    { type: TagTypeActionAdditional.ActionTakeImmediate, where: { target: "investigator" } },
    // Protecting others IS support: the tank family joins, cross-investigator scope only for moves.
    TagTypeTank.TankRedirectAttack,
    TagTypeTank.TankRedirectEncounter,
    TagTypeTank.TankRedirectDamageHorror,
    { type: TagTypeTank.TankMoveDamageHorror, where: { scope: "cross-investigator" } },
    // giving a teammate resources, or committing to a teammate's test
    TagTypeGainResource.GainResourceInvestigator,
    TagTypeCommit.CommitOtherInvestigator,
    // your skill added to another investigator's test (Double Team)
    { type: TagTypeStatsModAddStat.StatsModAddStat, where: { other: true } },
    // canceling an attack on another investigator at your location (Dodge, Bulwark)
    { type: TagTypeCancel.CancelAttack, where: { others: true } },
  ],
});

/**
 * Compound tag for clue-finding technology: discovering clues while bypassing or easing
 * the normal investigate test — discovering clues without investigating, or shroud reduction.
 * NOTE: discovering EXTRA clues on a *successful* investigation is not
 * clue-tech (it still requires investigating); those live in the Investigate compound.
 */
export const compoundTagClueTech = defineCompound({
  type: CompoundTagType.ClueTech,
  tags: [
    TagTypeLocationShroud.LocationShroudReduction,
    TagTypeClueDiscover.ClueDiscoverAnyLocation,
    TagTypeClueDiscover.ClueDiscoverConnectingLocation,
    TagTypeClueDiscover.ClueDiscoverYourLocation,
  ],
});

/**
 * Compound tag for difficulty reduction — every way to lower the effective difficulty
 * (target number) of a test: a direct cut (test-difficulty-reduce), reducing a location's
 * shroud (the difficulty of an investigation), or lowering an enemy's fight / evade value
 * (the difficulty of an attack / evasion). The target-lowering counterpart to boosting your
 * own skill value.
 */
export const compoundTagDifficultyReduction = defineCompound({
  type: CompoundTagType.DifficultyReduction,
  tags: [
    TagTypeTestDifficulty.TestDifficultyReduce,
    TagTypeLocationShroud.LocationShroudReduction,
    TagTypeEnemyValue.EnemyValueFightReduction,
    TagTypeEnemyValue.EnemyValueEvadeReduction,
  ],
});

/**
 * Compound tag for spending resources.
 * Groups all tags that involve spending resources as a cost.
 */
export const compoundTagSpendResource = defineCompound({
  type: CompoundTagType.SpendResource,
  tags: [
    TagTypeCostFree.CostFreeSpendResource,
    TagTypeCostReaction.CostReactionSpendResource,
    TagTypeCostAction.CostActionSpendResource,
    TagTypeCostOther.CostCommitSpendResource,
  ],
});

/**
 * Into-play "cheat": putting cards directly into play from hand/deck/discard,
 * bypassing the normal play action / sometimes the cost. A tempo / recursion enabler.
 */
export const compoundTagIntoPlayCheat = defineCompound({
  type: CompoundTagType.IntoPlayCheat,
  tags: [
    TagTypePlayArea.PlayAreaIntoPlayFromHand,
    TagTypePlayArea.PlayAreaIntoPlayFromDeck,
    TagTypePlayArea.PlayAreaIntoPlayFromDiscard,
    TagTypePlayArea.PlayAreaPlayIgnoringCost,
  ],
});

/**
 * Bold action: any card that bundles a basic action (Fight/Evade/Investigate/Parley/
 * Resign) into its own ability, regardless of which action.
 */
export const compoundTagBoldAction = defineCompound({
  type: CompoundTagType.BoldAction,
  tags: [
    TagTypeActionBold.ActionBoldFight,
    TagTypeActionBold.ActionBoldEvade,
    TagTypeActionBold.ActionBoldInvestigate,
    TagTypeActionBold.ActionBoldParley,
    TagTypeActionBold.ActionBoldResign,
  ],
});

/**
 * Chaos-token control: reveal more / ignore / cancel / predict / treat-as / seal —
 * the whole "play with the chaos bag draw" archetype.
 */
export const compoundTagChaosTokenControl = defineCompound({
  type: CompoundTagType.ChaosTokenControl,
  tags: [
    TagTypeChaosReveal.ChaosRevealMore,
    TagTypeChaosReveal.ChaosRevealAnotherInstead,
    TagTypeChaosReveal.ChaosRevealSealedInstead,
    TagTypeChaosEffect.ChaosEffectResolveChoose,
    TagTypeChaosEffect.ChaosEffectIgnoreEffect,
    TagTypeChaosEffect.ChaosEffectIgnoreModifier,
    TagTypeChaosEffect.ChaosEffectDoNotReveal,
    TagTypeChaosEffect.ChaosEffectModifier,
    TagTypeChaosEffect.ChaosEffectTreatTokenAs,
    TagTypeChaosEffect.ChaosEffectResolveAdditional,
    TagTypeChaosPredict.ChaosPredict,
    TagTypeCancel.CancelChaos,
    TagTypeChaosSeal.ChaosSealRevealed,
    TagTypeChaosSeal.ChaosSealTokenAny,
    // sealing a BAD token out of the bag (Seal of the Seventh Sign, The Chthonian Stone)
    TagTypeChaosSeal.ChaosSealTokenAutoFail,
    TagTypeChaosSeal.ChaosSealTokenSkull,
    TagTypeChaosSeal.ChaosSealTokenCultist,
    TagTypeChaosSeal.ChaosSealTokenTablet,
    TagTypeChaosSeal.ChaosSealTokenElderThing,
  ],
});

/** Bless/curse bag: adding, removing, replacing, sealing, or paying off bless/curse tokens. */
export const compoundTagBlessCurseBag = defineCompound({
  type: CompoundTagType.BlessCurseBag,
  tags: [
    TagTypeChaosBag.ChaosBagAddBless,
    TagTypeChaosBag.ChaosBagAddCurse,
    TagTypeChaosBag.ChaosBagRemoveBless,
    TagTypeChaosBag.ChaosBagRemoveCurse,
    TagTypeChaosBag.ChaosBagReplace,
    TagTypeChaosSeal.ChaosSealTokenBless,
    TagTypeChaosSeal.ChaosSealTokenCurse,
    TagTypeChaosReveal.ChaosRevealTokenBless,
    TagTypeChaosReveal.ChaosRevealTokenCurse,
    TagTypeChaosTokenPool.ChaosBagCountCondition,
  ],
});

/**
 * Big money: caring about HAVING a large resource pool — converting resources into power
 * or scaling with how many you hold. NOTE: merely generating resources is Economy, not
 * Big Money.
 */
export const compoundTagBigMoney = defineCompound({
  type: CompoundTagType.BigMoney,
  tags: [
    TagTypeSkillValueSource.SkillValueFromResource,
    { type: TagTypeCondition.ConditionResource, where: { comparison: "min" } },
    // spends from your pool and gains it back (High Roller)
    { type: TagTypeGainResource.GainResourceYou, where: { refund: true } },
  ],
});

/** Evasion package: the EVADE mechanic — automatic evade, mass evade, making evade easier. Disengaging (Elusive, Stealth) counts: fleeing is the point of evasion. Rewards for having evaded are Evade Payoff. */
export const compoundTagEvasionPackage = defineCompound({
  type: CompoundTagType.EvasionPackage,
  tags: [
    TagTypeAuto.AutoEvade,
    TagTypeEnemyEngage.EnemyEngageEvadeMultiple,
    TagTypeEnemyValue.EnemyValueEvadeReduction,
    TagTypeEnemyEngage.EnemyEngageDisengage,
  ],
});

/** Protector/tank: take hits for the team — redirect attacks, encounter cards, or damage/horror onto yourself, or move a teammate's damage onto your cards. */
export const compoundTagProtectorTank = defineCompound({
  type: CompoundTagType.ProtectorTank,
  tags: [
    TagTypeTank.TankRedirectAttack,
    TagTypeTank.TankRedirectEncounter,
    TagTypeTank.TankRedirectDamageHorror,
    // only the cross-investigator scope protects others; scope "self" (Tommy) is out
    { type: TagTypeTank.TankMoveDamageHorror, where: { scope: "cross-investigator" } },
  ],
});

/**
 * Fail-forward: turning a failed test into upside or softening it — after-fail payoffs, "if you fail"
 * upsides (getting the card or its ammo back), retries, failing by another amount, counting failed
 * tests, or canceling a failed test's effects (Stella Clark). A branch that is bad for you (`penalty`)
 * is not, and neither is turning the failure into a success (Lucky!, Lab Coat).
 */
export const compoundTagFailForward = defineCompound({
  type: CompoundTagType.FailForward,
  tags: [
    { type: TagTypeTimingAfter.TimingAfterFailSkillTest, unless: { penalty: true } },
    { type: TagTypeSkillTestCondition.SkillTestConditionFail, unless: { penalty: true } },
    TagTypeTestRepeat.TestRepeatFailed,
    TagTypeCancel.CancelFailedTestEffects,
    { type: TagTypeSkillValue.SkillValueMarginAdjust, where: { on: "fail" } },
    TagTypeSkillValue.SkillValueFailByExactly,
    TagTypeCondition.ConditionFailedTests,
  ],
});

/**
 * Discard-pile value: replaying / recurring cards from the discard pile — play, commit, or
 * put into play from it, or return its cards to hand or deck. Returning a committed skill to
 * hand after the test (recursion-skill) never touches the discard pile and is not here.
 */
export const compoundTagDiscardPileValue = defineCompound({
  type: CompoundTagType.DiscardPileValue,
  tags: [
    TagTypeRecursion.RecursionPlayFromDiscard,
    TagTypeRecursion.RecursionEvent,
    TagTypeRecursion.RecursionAsset,
    TagTypePlayArea.PlayAreaIntoPlayFromDiscard,
    { type: TagTypeCommit.CommitFromNonHand, where: { source: "discard" } },
    TagTypeDiscardPile.DiscardPileToHand,
    TagTypeDiscardPile.DiscardPileToDeck,
  ],
});

/**
 * Action compression: doing MORE PER ACTION — cheaper/free activations, an extra attack
 * inside one action, or readying to act again. NOTE: simply gaining extra actions is not
 * compression (you still do one thing per action); that is Extra Actions.
 */
export const compoundTagActionCompression = defineCompound({
  type: CompoundTagType.ActionCompression,
  tags: [
    TagTypeActionActivate.ActionActivateIgnoringCost,
    TagTypeActionActivate.ActionActivateFromHand,
    TagTypeActionAdditional.ActionAdditionalAttack,
    TagTypeReady.ReadySelf,
    TagTypeReady.ReadyAsset,
  ],
});

/**
 * Health safety: cards whose point is protecting your HEALTH — extra health (Five of Pentacles'
 * +1 health), cancelling damage, and damage healing. An asset's printed health to soak with is
 * its stat, not its text: a search asks `hp` for it.
 */
export const compoundTagHealthSafety = defineCompound({
  type: CompoundTagType.HealthSafety,
  tags: [
    TagTypeBuffInvestigatorStats.BuffInvestigatorHealth,
    TagTypeCancel.CancelDamage,
    TagTypeIgnore.IgnoreDamage,
    TagTypeLocationMove.LocationMoveDamage,
    TagTypeHeal.HealDamageYou,
    TagTypeHeal.HealDamageInvestigator,
    TagTypeHeal.HealDamageAlly,
    TagTypeHeal.HealDamageSelf,
  ],
});

/**
 * Sanity safety: cards whose point is protecting your SANITY — extra sanity (Directive's +3
 * sanity), cancelling horror, and horror healing (Peter Sylvestre). An asset's printed sanity to
 * soak with is its stat, not its text: a search asks `sa` for it.
 */
export const compoundTagSanitySafety = defineCompound({
  type: CompoundTagType.SanitySafety,
  tags: [
    TagTypeBuffInvestigatorStats.BuffInvestigatorSanity,
    TagTypeCancel.CancelHorror,
    TagTypeIgnore.IgnoreHorror,
    TagTypeHeal.HealHorrorYou,
    TagTypeHeal.HealHorrorInvestigator,
    TagTypeHeal.HealHorrorAlly,
    TagTypeHeal.HealHorrorSelf,
  ],
});

// Trait "support" archetypes: an argument-bearing tag (e.g. an extra slot restricted to a
// trait) joins ONLY when its argument matches, via `{ type, where }` members.

/** Cards that have something to do with the Tome trait (support + Tome-only slots). */
export const compoundTagTomeSupport = defineCompound({
  type: CompoundTagType.TomeSupport,
  tags: [
    TagTypeTraitSupport.TraitSupportTome,
    { type: TagTypeSlotAdditional.SlotAdditionalHand, where: { restrictedToTrait: "Tome" } },
  ],
});

/** Spell trait support (incl. Spell-only arcane slots). */
export const compoundTagSpellSupport = defineCompound({
  type: CompoundTagType.SpellSupport,
  tags: [
    TagTypeTraitSupport.TraitSupportSpell,
    { type: TagTypeSlotAdditional.SlotAdditionalArcane, where: { restrictedToTrait: "Spell" } },
  ],
});

/** Relic trait support. */
export const compoundTagRelicSupport = defineCompound({
  type: CompoundTagType.RelicSupport,
  tags: [
    TagTypeTraitSupport.TraitSupportRelic,
  ],
});

/**
 * Weapon support: cards that support the Weapon trait or its sub-traits Firearm / Melee /
 * Ranged (Extra Ammunition, Enchant Weapon), incl. hand slots restricted to them ("Viola"
 * Case, Bandolier).
 */
export const compoundTagWeaponSupport = defineCompound({
  type: CompoundTagType.WeaponSupport,
  tags: [
    TagTypeTraitSupport.TraitSupportWeapon,
    TagTypeTraitSupport.TraitSupportFirearm,
    TagTypeTraitSupport.TraitSupportMelee,
    TagTypeTraitSupport.TraitSupportRanged,
    { type: TagTypeSlotAdditional.SlotAdditionalHand, where: { restrictedToTrait: "Weapon" } },
    { type: TagTypeSlotAdditional.SlotAdditionalHand, where: { restrictedToTrait: "Firearm" } },
  ],
});

/** Ally support: cares about Ally assets — ally slots, readying allies, buffing their health/sanity (Charisma, Bonnie Walsh, The Star). */
export const compoundTagAllySupport = defineCompound({
  type: CompoundTagType.AllySupport,
  tags: [
    TagTypeTraitSupport.TraitSupportAlly,
    TagTypeSlotAdditional.SlotAdditionalAlly,
    { type: TagTypeReady.ReadyAsset, where: { restrictedToTrait: "Ally" } },
    TagTypeBuffAssetStats.BuffAssetHealth,
    TagTypeBuffAssetStats.BuffAssetSanity,
  ],
});

/** Ally Healing: heals an ally/asset (damage or horror) — the keep-your-allies-alive package (First Aid, Emergency Aid, Inspiring Presence). */
export const compoundTagAllyHealing = defineCompound({
  type: CompoundTagType.AllyHealing,
  tags: [
    TagTypeHeal.HealDamageAlly,
    TagTypeHeal.HealHorrorAlly,
  ],
});

/** Passive boost: an always-on (or condition-gated) skill boost while the card is in play — no per-test commitment. */
export const compoundTagPassiveBoost = defineCompound({
  type: CompoundTagType.PassiveBoost,
  tags: [
    TagTypeStatsModBoostPassive.StatsModBoostPassiveCombat,
    TagTypeStatsModBoostPassive.StatsModBoostPassiveAgility,
    TagTypeStatsModBoostPassive.StatsModBoostPassiveIntellect,
    TagTypeStatsModBoostPassive.StatsModBoostPassiveWillpower,
    TagTypeStatsModBoostPassive.StatsModBoostPassiveAny,
  ],
});

/** Cancel: cancels or ignores an incoming attack, damage, horror, draw, test result, weakness, or other effect (Diana Stanley payoff). */
export const compoundTagCancel = defineCompound({
  type: CompoundTagType.Cancel,
  tags: [
    TagTypeCancel.CancelAttack,
    TagTypeCancel.CancelChaos,
    TagTypeCancel.CancelDamage,
    TagTypeCancel.CancelEncounterDraw,
    TagTypeCancel.CancelEncounterEffect,
    TagTypeCancel.CancelHorror,
    TagTypeCancel.CancelRevelation,
    TagTypeCancel.CancelFailedTestEffects,
    TagTypeCancel.CancelWeaknessDraw,
    TagTypeCancel.CancelDoom,
    TagTypeCancel.CancelOwnEffect,
    TagTypeIgnore.IgnoreDamage,
    TagTypeIgnore.IgnoreHorror,
    TagTypeIgnore.IgnoreLoseAction,
    TagTypeIgnore.IgnoreLoseResource,
    TagTypeIgnore.IgnoreDiscardFromHand,
    TagTypeIgnore.IgnoreUseInstead,
    TagTypeIgnore.IgnoreWeaknessDraw,
  ],
});

/** Enemy mitigation: neutralize an enemy outright — discard, defeat regardless of health, shuffle back, push it away (Bait and Switch, Warning Shot), or stop it attacking / engaging. */
export const compoundTagEnemyMitigation = defineCompound({
  type: CompoundTagType.EnemyMitigation,
  tags: [
    TagTypeEnemyMitigation.EnemyMitigationDiscard,
    TagTypeEnemyMitigation.EnemyMitigationDefeat,
    TagTypeEnemyMitigation.EnemyMitigationBackToEncounterDeck,
    TagTypeBuffCannot.CannotAttackYou,
    TagTypeEnemyDebuff.EnemyCannotAttack,
    TagTypeBuffCannot.CannotEngageYou,
    TagTypeEnemyDebuff.EnemyExhaust,
    TagTypeLocationMove.LocationMoveEnemyDisplace,
  ],
});

/** Area damage: hits MULTIPLE enemies at once — every enemy at a location, or damage spread among them. */
export const compoundTagAreaDamage = defineCompound({
  type: CompoundTagType.AreaDamage,
  tags: [
    TagTypeDamage.DamageToEachEnemy,
    TagTypeDamage.DamageSpread,
  ],
});

/** Efficient damage: more damage per action — bonus damage, an extra attack, damage scaling with your success margin (the Shotguns), or carrying your attack's damage onto another enemy (Oops!). Damage without an attack is Testless Damage. */
export const compoundTagEfficientDamage = defineCompound({
  type: CompoundTagType.EfficientDamage,
  tags: [
    TagTypeDamage.DamagePlus,
    // "instead of its standard damage, 1 per point you succeed by" (the Shotguns)
    TagTypeDamage.DamageInsteadRange,
    TagTypeDamage.DamageRedirectOwnAttack,
    TagTypeActionAdditional.ActionAdditionalAttack,
  ],
});

/**
 * Testless damage: deals damage WITHOUT a skill test, as Testless decides it — to enemies at your
 * location, at a connecting location, the attacking or engaged enemy, or by turning an enemy's attack
 * onto another enemy (Beat Cop, Dynamite Blast, Guard Dog, Aquinnah). Damage after a test or as its
 * result (Blinding Light, Long Shot) is Automatic Damage only. Efficient Damage is the +damage /
 * extra-attack family.
 */
export const compoundTagTestlessDamage = defineCompound({
  type: CompoundTagType.TestlessDamage,
  tags: [
    TagTypeDamage.DamageToEnemyYourLocation,
    TagTypeDamage.DamageToEachEnemy,
    TagTypeDamage.DamageToEnemyConnectingLocation,
    TagTypeDamage.DamageToAttackingEnemy,
    TagTypeDamage.DamageToEngagedEnemy,
    TagTypeDamage.DamageToEvadedEnemy,
    TagTypeDamage.DamageRedirectAttack,
    // moving your own damage onto an enemy (Drain Essence, The Home Front)
    TagTypeLocationMove.LocationMoveDamage,
  ],
  notWith: onATest,
});

/**
 * Efficient clue: more clues per investigation — additional clues at the investigated
 * location or elsewhere on top of the normal one (the clue twin of Efficient Damage). Rite
 * of Seeking, Deciphered Reality. Distinct from Investigate Payoff (rewarded for
 * investigating generally) — this is the card's OWN investigation netting extra clues.
 */
export const compoundTagEfficientClue = defineCompound({
  type: CompoundTagType.EfficientClue,
  tags: [
    TagTypeClueAdditional.ClueAdditionalThisLocation,
    { type: TagTypeClueAdditional.ClueAdditionalOtherLocation, where: { instead: false } },
  ],
});

/**
 * Remote clue: gather clues from a location OTHER than your own — investigate / discover at
 * a connecting, adjacent, revealed, or any location (Seeking Answers grabs clues from a
 * connecting location). Distinct from Efficient Clue (volume) — this is about REACH.
 */
export const compoundTagRemoteClue = defineCompound({
  type: CompoundTagType.RemoteClue,
  tags: [
    TagTypeClueDiscover.ClueDiscoverConnectingLocation,
    TagTypeClueDiscover.ClueDiscoverAnyLocation,
    TagTypeClueAdditional.ClueAdditionalOtherLocation,
    TagTypeRemote.RemoteInvestigate,
  ],
});

/** Search: dig through a deck (yours, another investigator's, the discard, encounter, or bonded) for a specific card. */
export const compoundTagSearch = defineCompound({
  type: CompoundTagType.Search,
  tags: [
    TagTypeDeckSearch.DeckSearchYou,
    TagTypeDeckSearch.DeckSearchInvestigator,
    TagTypeDeckSearch.DeckSearchDiscard,
    TagTypeDeckSearch.DeckSearchEncounter,
    // cards that pay off being found by a search (Mandy Thompson's Occult Evidence)
    TagTypeDeckSearch.DeckSearchReaction,
    // finding a card among looked-at ones (Scroll of Secrets) is the same job
    TagTypeDeckLook.DeckLookTake,
    // bonded-fetch is deliberately NOT here: fetching from the set-aside bonded pool is not a
    // deck search.
  ],
});

/** Economy: generate resources, share them, discount costs, pay from a card's stored resources (the EOTE wallets), or put cards into play skipping their normal cost. */
export const compoundTagEconomy = defineCompound({
  type: CompoundTagType.Economy,
  tags: [
    // a refund of what the card spent is no income (High Roller)
    { type: TagTypeGainResource.GainResourceYou, unless: { refund: true } },
    TagTypeGainResource.GainResourceInvestigator,
    TagTypeGainResource.GainResourceMoveInvestigator,
    TagTypeCostDiscount.CostDiscount,
    // a play at no cost of only itself or its copy makes nothing else cheaper (Easy Mark)
    { type: TagTypePlayArea.PlayAreaPlayIgnoringCost, unless: { self: true } },
    TagTypeCostOther.CostAlternatePayment,
  ],
});

/** Gain resource: gain resources, or give them to an investigator — the part of Economy that is income.
 *  A refund of what the card spent is no income (High Roller); moving resources between investigators
 *  gains nothing. */
export const compoundTagGainResource = defineCompound({
  type: CompoundTagType.GainResource,
  tags: [
    { type: TagTypeGainResource.GainResourceYou, unless: { refund: true } },
    TagTypeGainResource.GainResourceInvestigator,
  ],
});

/**
 * Needs an enemy: the card acts on one, so it does nothing without one there. It fights, evades or
 * engages one (bold or not), damages, moves, exhausts, defeats, readies or attaches to one, reads its
 * values, or helps the next fight (Snipe). An enemy only named is not acted on: Barricade keeps enemies
 * out, Custom Ammunition adds damage against a trait.
 */
export const compoundTagNeedsEnemy = defineCompound({
  type: CompoundTagType.NeedsEnemy,
  tags: [
    TagTypeActionBold.ActionBoldFight,
    TagTypeActionBold.ActionBoldEvade,
    TagTypeActionBold.ActionBoldEngage,
    TagTypeAuto.AutoEvade,
    TagTypeAttach.AttachEnemy,
    TagTypeLocationYour.LocationYourEnemy,
    TagTypeLocationConnecting.LocationConnectingEnemy,
    TagTypeDamage.DamageToEnemyYourLocation,
    TagTypeDamage.DamageToEnemyConnectingLocation,
    TagTypeDamage.DamageToEachEnemy,
    TagTypeDamage.DamageToEvadedEnemy,
    TagTypeDamage.DamageToEngagedEnemy,
    TagTypeDamage.DamageToAttackingEnemy,
    TagTypeEnemyEngage.EnemyEngageWithYou,
    TagTypeEnemyEngage.EnemyEngageWithYouMultiple,
    TagTypeEnemyEngage.EnemyEngageDisengage,
    TagTypeEnemyEngage.EnemyEngageTargetEngaged,
    TagTypeEnemyEngage.EnemyEngageEffect,
    TagTypeEnemyEngage.EnemyEngageEvadeMultiple,
    TagTypeEnemyRestriction.EnemyTargetExhausted,
    TagTypeEnemyRestriction.EnemyTargetAttacking,
    TagTypeEnemyMitigation.EnemyMitigationDefeat,
    TagTypeEnemyMitigation.EnemyMitigationBackToEncounterDeck,
    TagTypeEnemyMitigation.EnemyMitigationDiscard,
    TagTypeEnemyDebuff.EnemyDoesNotReady,
    TagTypeEnemyDebuff.EnemyExhaust,
    TagTypeLocationMove.LocationMoveEnemyDisplace,
    TagTypeLocationMove.LocationMoveEnemyControl,
    TagTypeLocationMove.LocationMoveEnemyToYou,
    TagTypeEnemyValue.EnemyValueHealth,
    TagTypeEnemyValue.EnemyValueRemainingHealth,
    TagTypeEnemyValue.EnemyValueFight,
    TagTypeEnemyValue.EnemyValueEvade,
    TagTypeEnemyValue.EnemyValueDamage,
    TagTypeEnemyValue.EnemyValueHorror,
    TagTypeEnemyValue.EnemyValueFightReduction,
    TagTypeEnemyValue.EnemyValueEvadeReduction,
    // "during the next fight action you perform" (Snipe)
    { type: TagTypeTestMisc.TestYouPerform, where: { action: "fight" } },
  ],
});

/**
 * Needs a clue: the card investigates, or discovers or counts clues at a location, so it does nothing
 * where there are none (Seeking Answers, Working a Hunch, Truth from Fiction). Lowering a shroud is for
 * investigating there (Breach the Door).
 */
export const compoundTagNeedsClue = defineCompound({
  type: CompoundTagType.NeedsClue,
  tags: [
    TagTypeActionBold.ActionBoldInvestigate,
    TagTypeRemote.RemoteInvestigate,
    TagTypeLocationShroud.LocationShroudReduction,
    TagTypeClueDiscover.ClueDiscoverAnyLocation,
    TagTypeClueDiscover.ClueDiscoverConnectingLocation,
    TagTypeClueDiscover.ClueDiscoverYourLocation,
    TagTypeLocationProperty.LocationClueExist,
  ],
});

/**
 * Needs an asset in play: the card works on one, attaching to it, placing uses on it, readying,
 * resolving, returning or discarding it (Trusted, Extra Ammunition, Galvanize, Hand-Eye Coordination,
 * Calling in Favors, Sacrifice), or moving your damage onto assets (Wrong Place, Right Time). A card
 * returning only itself to hand (Magnifying Glass) needs nothing else. Uses placed as one choice beside another are not needed (Emergency
 * Cache's "gain 4 resources or place 4 supply tokens"), nor an attachment an investigator can take
 * instead (Spectral Shield).
 */
export const compoundTagNeedsAsset = defineCompound({
  type: CompoundTagType.NeedsAsset,
  tags: [
    TagTypeAttach.AttachAsset,
    { type: TagTypeUsesSupport.UsesSupportAmmo, unless: { choice: true } },
    { type: TagTypeUsesSupport.UsesSupportCharge, unless: { choice: true } },
    { type: TagTypeUsesSupport.UsesSupportEvidence, unless: { choice: true } },
    { type: TagTypeUsesSupport.UsesSupportSecret, unless: { choice: true } },
    { type: TagTypeUsesSupport.UsesSupportSupply, unless: { choice: true } },
    TagTypeReady.ReadyAsset,
    { type: TagTypeActionActivate.ActionActivateIgnoringCost, unless: { zone: "discard" } },
    TagTypeControl.ControlYourCard,
    { type: TagTypePlayArea.PlayAreaToHand, unless: { self: true } },
    { type: TagTypeCostOther.CostDiscardCard, where: { from: "play" }, unless: { optional: true } },
    { type: TagTypeTank.TankMoveDamageHorror, where: { scope: "offload" } },
  ],
  notWith: [TagTypeAttach.AttachInvestigator],
});

/**
 * Test action: a Fight, Investigate or Evade, a skill test unless it evades automatically (Cunning
 * Distraction, Decoy). Parley, Engage, Move and Resign are bold actions too (action-bold-*), but not
 * always a test.
 */
export const compoundTagTestAction = defineCompound({
  type: CompoundTagType.TestAction,
  tags: [
    TagTypeActionBold.ActionBoldFight,
    TagTypeActionBold.ActionBoldInvestigate,
    TagTypeActionBold.ActionBoldEvade,
  ],
});

/** Test initiate: the card starts a skill test of its own, of any skill ("Test [willpower] (3)"). */
export const compoundTagTestInitiate = defineCompound({
  type: CompoundTagType.TestInitiate,
  tags: [
    TagTypeTestInitiate.TestInitiateAgility,
    TagTypeTestInitiate.TestInitiateCombat,
    TagTypeTestInitiate.TestInitiateIntellect,
    TagTypeTestInitiate.TestInitiateWillpower,
  ],
});

/**
 * Discover clue: discovers clues at a location, or more than one where it discovers them, by a test or
 * not (Working a Hunch, Deduction). Clue Consequence is the part that comes as a test's result.
 */
export const compoundTagDiscoverClue = defineCompound({
  type: CompoundTagType.DiscoverClue,
  tags: [
    TagTypeClueDiscover.ClueDiscoverYourLocation,
    TagTypeClueDiscover.ClueDiscoverConnectingLocation,
    TagTypeClueDiscover.ClueDiscoverAnyLocation,
    TagTypeClueAdditional.ClueAdditionalThisLocation,
    TagTypeClueAdditional.ClueAdditionalOtherLocation,
  ],
});

/**
 * Discards itself: the card discards itself from play by its own text, as an effect (Archaic Glyphs), as
 * the cost of an ability (Lantern, Beat Cop), or once its uses run out (First Aid, Lockpicks).
 */
export const compoundTagDiscardsItself = defineCompound({
  type: CompoundTagType.DiscardsItself,
  tags: [
    TagTypeDiscardFromPlay.DiscardFromPlaySelf,
    TagTypeDiscardFromPlay.DiscardFromPlaySelfNoUses,
    TagTypeCostAction.CostActionDiscardSelf,
    TagTypeCostFree.CostFreeDiscardSelf,
    TagTypeCostReaction.CostReactionDiscardSelf,
  ],
});

/**
 * Your location: the effect depends on where you are — what is at your location or connects to it,
 * the enemies engaged with you, your location's clues and enemies, and the actions the rules take
 * there (Fight, Investigate, Evade, Engage, Parley, Move). An investigator "at any location" is not
 * (Ward of Protection (2)). A card that reaches any location instead (remote-*) still has its other
 * tags, so a filter for where you are leaves remote-* out itself.
 */
export const compoundTagYourLocation = defineCompound({
  type: CompoundTagType.YourLocation,
  tags: [
    { type: TagTypeLocationYour.LocationYourInvestigator, unless: { anyLocation: true } },
    TagTypeLocationYour.LocationYourEnemy,
    TagTypeLocationYour.LocationYourAlly,
    TagTypeDamage.DamageToEnemyYourLocation,
    TagTypeClueDiscover.ClueDiscoverYourLocation,
    TagTypeCluePlace.CluePlaceYourLocation,
    TagTypeClueAdditional.ClueAdditionalThisLocation,
    TagTypeAttach.AttachLocation,
    TagTypeLocationConnecting.LocationConnectingEnemy,
    TagTypeLocationConnecting.LocationConnectingInvestigator,
    TagTypeClueDiscover.ClueDiscoverConnectingLocation,
    TagTypeDamage.DamageToEnemyConnectingLocation,
    TagTypeLocationMove.LocationMoveInvestigatorSelf,
    TagTypeLocationShroud.LocationShroudDependent,
    TagTypeDamage.DamageToEngagedEnemy,
    TagTypeEnemyEngage.EnemyEngageWithYou,
    TagTypeLocationProperty.LocationClueExist,
    TagTypeLocationProperty.LocationClueZero,
    TagTypeLocationProperty.LocationEnemyZero,
    TagTypeTimingWhen.TimingWhenEnemyEntersLocation,
    TagTypeTimingWhen.TimingWhenEnemySpawnsYourLocation,
    TagTypeActionBold.ActionBoldFight,
    TagTypeActionBold.ActionBoldInvestigate,
    TagTypeActionBold.ActionBoldEvade,
    TagTypeActionBold.ActionBoldEngage,
    TagTypeActionBold.ActionBoldParley,
    TagTypeActionBold.ActionBoldMove,
  ],
});

/** Clue-on-location: cares about whether clues are ON a location — keyed to clue presence/absence, or dropping clues to set it up. */
export const compoundTagClueOnLocation = defineCompound({
  type: CompoundTagType.ClueOnLocation,
  tags: [
    TagTypeLocationProperty.LocationClueExist,
    TagTypeLocationProperty.LocationClueZero,
    TagTypeCluePlace.CluePlaceYourLocation,
    TagTypeCostFree.CostFreeSpendClue,
    TagTypeCostReaction.CostReactionSpendClue,
  ],
});

/** Off-stat combat: fight with a non-[combat] stat or evade with a non-[agility] stat — use it instead, or ADD it on top (Mind over Matter, Spectral Razor, Mystic willpower-fighters). */
export const compoundTagOffStatCombat = defineCompound({
  type: CompoundTagType.OffStatCombat,
  tags: [
    { type: TagTypeStatsModUseInstead.StatsModUseInstead, where: { instead: "combat" } },
    { type: TagTypeStatsModUseInstead.StatsModUseInstead, where: { instead: "agility" } },
    { type: TagTypeStatsModAddStat.StatsModAddStat, where: { action: "fight" } },
    { type: TagTypeStatsModAddStat.StatsModAddStat, where: { action: "evade" } },
  ],
});

/** Off-stat investigation: investigate with a non-[intellect] stat — use another stat instead (Rite of Seeking → willpower) or ADD one on top (Lockpicks → agility). */
export const compoundTagOffStatInvestigation = defineCompound({
  type: CompoundTagType.OffStatInvestigation,
  tags: [
    { type: TagTypeStatsModUseInstead.StatsModUseInstead, where: { instead: "intellect" } },
    { type: TagTypeStatsModAddStat.StatsModAddStat, where: { action: "investigate" } },
  ],
});

/** Extra actions: grants additional actions for the turn — MORE actions, not more per action (distinct from action compression). */
export const compoundTagExtraActions = defineCompound({
  type: CompoundTagType.ExtraActions,
  tags: [
    TagTypeActionAdditional.ActionAdditional,
    // immediate out-of-sequence actions (Quick Thinking, Haste) are still extra actions
    TagTypeActionAdditional.ActionTakeImmediate,
  ],
});

/** Action uses-count cost: an [action] ability gated on spending a printed use-token — any uses-count type (charge/ammo, supply, or secret) — the 'Uses (N): [action] spend 1' weapon/tool/spell engine. */
export const compoundTagActionUsesCost = defineCompound({
  type: CompoundTagType.ActionUsesCost,
  tags: [
    TagTypeCostAction.CostActionSpendCharge,
    TagTypeCostAction.CostActionSpendAmmo,
    TagTypeCostAction.CostActionSpendSupply,
    TagTypeCostAction.CostActionSpendSecret,
  ],
});

/** Multi-enemy: deals with MULTIPLE enemies at once — area damage, mass evade, mass disengage, or mass engage (Dynamite Blast, Elusive, Cat Burglar). */
export const compoundTagMultiEnemy = defineCompound({
  type: CompoundTagType.MultiEnemy,
  tags: [
    TagTypeDamage.DamageToEachEnemy,
    TagTypeDamage.DamageSpread,
    TagTypeEnemyEngage.EnemyEngageEvadeMultiple,
    TagTypeEnemyEngage.EnemyEngageWithYouMultiple,
    { type: TagTypeEnemyEngage.EnemyEngageDisengage, where: { fromAll: true } },
  ],
});

/**
 * Mobility: the card MOVES you (or the performing investigator) — repositioning / movement
 * compression (move and act in one action: Duke moves to investigate; Pathfinder grants an
 * extra move). A card may be both Mobility and Evasion Package (Elusive moves AND disengages);
 * Duke is Mobility only (it does not escape anything).
 */
export const compoundTagMobility = defineCompound({
  type: CompoundTagType.Mobility,
  tags: [
    TagTypeLocationMove.LocationMoveInvestigatorSelf,
    TagTypeLocationMove.LocationMoveInvestigatorPerformer,
    TagTypeLocationMove.LocationMoveInvestigatorAny,
    TagTypeActionBold.ActionBoldMove,
    { type: TagTypeActionAdditional.ActionTakeImmediate, where: { action: BasicAction.Move } },
    // creating map connections is mobility enablement (Open Gate)
    TagTypeLocationConnecting.LocationCreateConnection,
  ],
});

/** Slot Tech: slot juggling — converting a slot's type, copies sharing one slot, or a card ignoring its slot entirely (Abigail Foreman; Trigger Man). Granting EXTRA slots is the AdditionalSlot compound. */
export const compoundTagSlotTech = defineCompound({
  type: CompoundTagType.SlotTech,
  tags: [
    TagTypeSlotConvert.SlotConvert,
    TagTypeSlotShare.SlotShare,
    TagTypeSlotIgnore.SlotIgnore,
  ],
});

/** Victory Display: banks victory points — adding itself (Delve Too Deep) or encounter cards (The Eye of Truth; Blood of K'n-yan) to the victory display. */
export const compoundTagVictoryDisplay = defineCompound({
  type: CompoundTagType.VictoryDisplay,
  tags: [
    TagTypeVictory.VictoryDisplaySelf,
    TagTypeVictory.VictoryDisplayAddEncounter,
  ],
});

/** Combat Boost: makes you better at FIGHTING — any [combat] boost, in-test / passive / lasting. Stat-agnostic "+N skill value" boosts are Skill Value Boost. */
export const compoundTagCombatBoost = defineCompound({
  type: CompoundTagType.CombatBoost,
  tags: [
    TagTypeStatsModBoostInTest.StatsModBoostInTestCombat,
    TagTypeStatsModBoostPassive.StatsModBoostPassiveCombat,
    TagTypeStatsModBoostLasting.StatsModBoostLastingCombat,
  ],
});

/** Agility Boost: makes you better at EVADING — any [agility] boost, in-test / passive / lasting. Stat-agnostic "+N skill value" boosts are Skill Value Boost. */
export const compoundTagAgilityBoost = defineCompound({
  type: CompoundTagType.AgilityBoost,
  tags: [
    TagTypeStatsModBoostInTest.StatsModBoostInTestAgility,
    TagTypeStatsModBoostPassive.StatsModBoostPassiveAgility,
    TagTypeStatsModBoostLasting.StatsModBoostLastingAgility,
  ],
});

/** Intellect Boost: makes you better at INVESTIGATING — any [intellect] boost, in-test / passive / lasting. Stat-agnostic "+N skill value" boosts are Skill Value Boost. */
export const compoundTagIntellectBoost = defineCompound({
  type: CompoundTagType.IntellectBoost,
  tags: [
    TagTypeStatsModBoostInTest.StatsModBoostInTestIntellect,
    TagTypeStatsModBoostPassive.StatsModBoostPassiveIntellect,
    TagTypeStatsModBoostLasting.StatsModBoostLastingIntellect,
  ],
});

/** Willpower boost: raises willpower — in a test, passively, or for a duration. The fourth stat compound. */
export const compoundTagWillpowerBoost = defineCompound({
  type: CompoundTagType.WillpowerBoost,
  tags: [
    TagTypeStatsModBoostInTest.StatsModBoostInTestWillpower,
    TagTypeStatsModBoostPassive.StatsModBoostPassiveWillpower,
    TagTypeStatsModBoostLasting.StatsModBoostLastingWillpower,
  ],
});

/**
 * Skill-value boost: "+N skill value" / "+N to each of your skills" — stat-agnostic boosts
 * (Lucky!, the EOTE wallets, Well Prepared). Split out of the four per-stat compounds so
 * Combat/Agility/Intellect/Willpower Boost list only cards that name that stat.
 */
export const compoundTagSkillValueBoost = defineCompound({
  type: CompoundTagType.SkillValueBoost,
  tags: [
    TagTypeStatsModBoostInTest.StatsModBoostInTestAny,
    TagTypeStatsModBoostPassive.StatsModBoostPassiveAny,
    TagTypeStatsModBoostLasting.StatsModBoostLastingAny,
  ],
});

/** Card draw: refilling your hand — draw cards for yourself or another investigator (the Harvey Walters engine). */
export const compoundTagDraw = defineCompound({
  type: CompoundTagType.Draw,
  tags: [
    TagTypeDeckDraw.DeckDrawYou,
    TagTypeDeckDraw.DeckDrawInvestigator,
    TagTypeDeckDraw.DeckDrawFillHand,
  ],
});

/** Big hand: cares about how many cards are in your hand — scaling with, or raising, your hand size, or
 *  starting with more of them (Laboratory Assistant, Studious). */
export const compoundTagBigHand = defineCompound({
  type: CompoundTagType.BigHand,
  tags: [
    { type: TagTypeCondition.ConditionHandSize, where: { comparison: "min" } },
    { type: TagTypeHandSize.HandSizeDependent, where: { comparison: "min" } },
    TagTypeHandSize.HandSizeMaxIncrease,
    TagTypeHandSize.HandSizeOpeningIncrease,
  ],
});

/** Small hand: better with few cards in your hand — gated on, or scaling against, how many you hold
 *  (Last Chance, Madame Labranche). The mirror of Big Hand (Patrice Hathaway). */
export const compoundTagSmallHand = defineCompound({
  type: CompoundTagType.SmallHand,
  tags: [
    { type: TagTypeCondition.ConditionHandSize, where: { comparison: "max" } },
    { type: TagTypeHandSize.HandSizeDependent, where: { comparison: "max" } },
  ],
});

/** Commit: the committing-skill-cards archetype — commit to others, from outside hand, fetch, add icons, or care how many cards are committed (Winifred Habbamock, Silas Marsh). */
export const compoundTagCommit = defineCompound({
  type: CompoundTagType.Commit,
  tags: [
    TagTypeCommit.CommitOtherInvestigator,
    TagTypeCommit.CommitFromNonHand,
    TagTypeCommit.CommitFetch,
    TagTypeSkillCommit.SkillCommitGainIcon,
    TagTypeCommit.CommitCountCondition,
  ],
});

/**
 * Treachery handling: cancel, discard, blank, skip or replace drawing (On the Hunt), discard one from
 * the encounter deck before it is drawn (Scroll of the Pharaohs), take another investigator's or hand
 * yours over, ignore part of it, help through its test, or otherwise answer treacheries / encounter
 * effects — a major Mystic & Survivor defensive archetype. A reward for having passed its test (Holy
 * Rosary) is not.
 */
export const compoundTagTreacheryHandling = defineCompound({
  type: CompoundTagType.TreacheryHandling,
  tags: [
    TagTypeCancel.CancelRevelation,
    TagTypeDiscardFromPlay.DiscardTreacheryInPlay,
    TagTypeCancel.CancelEncounterEffect,
    TagTypeCancel.CancelEncounterDraw,
    { type: TagTypeEncounter.EncounterBlankText, where: { target: "treachery" } },
    // skipping the mythos "draw encounter cards" step (A Watchful Peace, Deliverance)
    TagTypePhase.PhaseSkip,
    // acting when you would draw your encounter card, instead of it (On the Hunt, First Watch)
    { type: TagTypeTimingPhaseSequence.PhaseMythosDrawEncounter, where: { timing: "when" } },
    // discarding an encounter card before anyone draws it (Scroll of the Pharaohs, Scroll of Secrets)
    TagTypeDeckDiscard.DeckDiscardEncounter,
    // handing your encounter card to another investigator ("You handle this one!")
    TagTypeEncounter.EncounterOffload,
    // taking another investigator's encounter card ("Let me handle this!", Martyr's Vambrace)
    TagTypeTank.TankRedirectEncounter,
    // ignoring what an encounter card would make you do (Deny Existence)
    TagTypeIgnore.IgnoreDamage,
    TagTypeIgnore.IgnoreHorror,
    TagTypeIgnore.IgnoreLoseAction,
    TagTypeIgnore.IgnoreLoseResource,
    TagTypeIgnore.IgnoreDiscardFromHand,
    // a bonus for its test or a way through it (Tooth of Eztli, Pnakotic Manuscripts)
    { type: TagTypeTestMisc.TestOnTreachery, unless: { after: true } },
  ],
});

/** Encounter deck: interacting with the ENCOUNTER deck — voluntarily drawing, looking, searching, discarding, shuffling, or choosing a revealed card. */
export const compoundTagEncounterDeck = defineCompound({
  type: CompoundTagType.EncounterDeck,
  tags: [
    TagTypeDeckDraw.DeckDrawEncounter,
    TagTypeDeckLook.DeckLookEncounter,
    TagTypeDeckLook.DeckRevealEncounter,
    TagTypeDeckSearch.DeckSearchEncounter,
    TagTypeDeckDiscard.DeckDiscardEncounter,
  ],
});

/** Chaos-token downside: the card suffers when a bad symbol is revealed (the risk side of spell weapons — Shrivelling, Blinding Light). */
export const compoundTagChaosTokenDownside = defineCompound({
  type: CompoundTagType.ChaosTokenDownside,
  tags: [
    TagTypeChaosDownside.ChaosDownsideDamage,
    TagTypeChaosDownside.ChaosDownsideHorror,
    TagTypeChaosDownside.ChaosDownsideResource,
    TagTypeChaosDownside.ChaosDownsideAction,
    TagTypeChaosDownside.ChaosDownsideDiscard,
  ],
});

/**
 * Doom adding: puts doom into play (power at the price of advancing the agenda) — a big Mystic
 * archetype. Every doom-add target counts: your own cards (Arcane Initiate), an enemy (String of
 * Curses) or the agenda (Fickle Fortune).
 */
export const compoundTagDoomAdding = defineCompound({
  type: CompoundTagType.DoomAdding,
  tags: [
    TagTypeDoom.DoomAdd,
    TagTypeCostOther.CostAddDoomSelf,
  ],
});

/** Self-harm (damage): you take your own DAMAGE — to activate an ability, or as a card's chaos-token risk. */
export const compoundTagSelfHarmDamage = defineCompound({
  type: CompoundTagType.SelfHarmDamage,
  tags: [
    TagTypeCostFree.CostFreeDamageSelf,
    TagTypeCostReaction.CostReactionDamageSelf,
    TagTypeCostOther.CostDamageSelf,
    TagTypeChaosDownside.ChaosDownsideDamage,
  ],
});

/** Self-harm (horror): you take your own HORROR — to activate an ability, a flat cost (Ward of Protection), or a card's chaos-token risk (Shrivelling). */
export const compoundTagSelfHarmHorror = defineCompound({
  type: CompoundTagType.SelfHarmHorror,
  tags: [
    TagTypeCostFree.CostFreeHorrorSelf,
    TagTypeCostReaction.CostReactionHorrorSelf,
    TagTypeCostOther.CostHorrorSelf,
    TagTypeChaosDownside.ChaosDownsideHorror,
  ],
});

/** Heal (damage): removes DAMAGE — from you, another investigator, an ally/asset, or this card (Vincent Lee cares). */
export const compoundTagHealDamage = defineCompound({
  type: CompoundTagType.HealDamage,
  tags: [
    TagTypeHeal.HealDamageYou,
    TagTypeHeal.HealDamageInvestigator,
    TagTypeHeal.HealDamageAlly,
    TagTypeHeal.HealDamageSelf,
  ],
});

/** Heal (horror): removes HORROR — from you, another investigator, an ally/asset, or this card. Paying off
 *  a heal (Private Practice) is timing-after-heal-horror, as the damage twin is. */
export const compoundTagHealHorror = defineCompound({
  type: CompoundTagType.HealHorror,
  tags: [
    TagTypeHeal.HealHorrorYou,
    TagTypeHeal.HealHorrorInvestigator,
    TagTypeHeal.HealHorrorAlly,
    TagTypeHeal.HealHorrorSelf,
  ],
});

/** Conditional passive boost: an always-on boost that only applies to a specific action (Magnifying Glass — +1 [int] only when investigating). */
export const compoundTagConditionalPassiveBoost = defineCompound({
  type: CompoundTagType.ConditionalPassiveBoost,
  tags: [
    { type: TagTypeStatsModBoostPassive.StatsModBoostPassiveCombat, where: { action: "fight" } },
    { type: TagTypeStatsModBoostPassive.StatsModBoostPassiveAgility, where: { action: "evade" } },
    { type: TagTypeStatsModBoostPassive.StatsModBoostPassiveIntellect, where: { action: "investigate" } },
    { type: TagTypeStatsModBoostPassive.StatsModBoostPassiveAny, where: { action: "fight" } },
    { type: TagTypeStatsModBoostPassive.StatsModBoostPassiveAny, where: { action: "evade" } },
    { type: TagTypeStatsModBoostPassive.StatsModBoostPassiveAny, where: { action: "parley" } },
  ],
});

/** Exhaust to activate: an ability that exhausts the card as its cost (action / reaction / free). */
export const compoundTagExhausts = defineCompound({
  type: CompoundTagType.Exhausts,
  tags: [
    TagTypeCostAction.CostActionExhaustSelf,
    TagTypeCostReaction.CostReactionExhaustSelf,
    TagTypeCostFree.CostFreeExhaustSelf,
  ],
});

/** Player-deck look: look at / reorder the top of a player deck — yours or an ally's. */
export const compoundTagPlayerDeckLook = defineCompound({
  type: CompoundTagType.PlayerDeckLook,
  tags: [TagTypeDeckLook.DeckLookYou, TagTypeDeckLook.DeckLookInvestigator],
});

/** Keyword suppression: turn off an enemy's abilities — blank its text, or ignore one keyword (Retaliate/Aloof/Elusive). Mind Wipe, .45 Automatic (2). */
export const compoundTagKeywordSuppression = defineCompound({
  type: CompoundTagType.KeywordSuppression,
  tags: [
    { type: TagTypeEncounter.EncounterBlankText, where: { target: "enemy" } },
    TagTypeEnemyRestriction.EnemyIgnoreKeyword,
  ],
});

/** Evade payoff: rewarded for evading GENERALLY — a passive evade boost, or a trigger after you evade (Pickpocketing). The evade twin of Investigate Payoff; distinct from the evasion package (cards that DO the evading). */
export const compoundTagEvadePayoff = defineCompound({
  type: CompoundTagType.EvadePayoff,
  tags: [
    TagTypeTimingAfter.TimingAfterEvadeEnemy,
    TagTypeTimingAfter.TimingAfterSuccessfullyEvadeEnemy,
    { type: TagTypeStatsModBoostPassive.StatsModBoostPassiveAgility, where: { action: "evade" } },
    { type: TagTypeStatsModBoostPassive.StatsModBoostPassiveAny, where: { action: "evade" } },
  ],
});

/** Additional slot: grants an EXTRA play slot (arcane / hand / ally / accessory / tarot / generic), letting you field more permanents than normal. Book of Shadows, Charisma. */
export const compoundTagAdditionalSlot = defineCompound({
  type: CompoundTagType.AdditionalSlot,
  tags: [
    TagTypeSlotAdditional.SlotAdditionalAccessory,
    TagTypeSlotAdditional.SlotAdditionalAlly,
    TagTypeSlotAdditional.SlotAdditionalArcane,
    TagTypeSlotAdditional.SlotAdditionalHand,
    TagTypeSlotAdditional.SlotAdditionalTarot,
  ],
});

/** Enemy nerf: applies a lingering NEGATIVE modifier to an enemy (the inverse of a buff) — it cannot attack/move/engage, gains aloof, doesn't ready, is forced to exhaust, or has its text blanked. Mind Wipe. */
export const compoundTagEnemyNerf = defineCompound({
  type: CompoundTagType.EnemyNerf,
  tags: [
    TagTypeEnemyDebuff.EnemyDoesNotReady,
    TagTypeEnemyDebuff.EnemyCannotMoveIntoLocation,
    TagTypeEnemyDebuff.EnemyCannotAttack,
    TagTypeEnemyDebuff.EnemyCannotMove,
    TagTypeEnemyDebuff.EnemyExhaust,
    { type: TagTypeEncounter.EncounterBlankText, where: { target: "enemy" } },
    // giving an enemy aloof so it won't engage you (Hiding Spot, Blackmail File)
    TagTypeGainKeyword.GainKeywordAloof,
  ],
});

/**
 * Engagement: the card revolves around enemy ENGAGEMENT — pulling enemies to you (Taunt),
 * triggering off engaging (Zoey's Cross), or caring about being engaged with exactly one
 * enemy (Machete). The aggro/tank "I'll hold the line" cluster.
 */
export const compoundTagEngagement = defineCompound({
  type: CompoundTagType.Engagement,
  tags: [
    TagTypeEnemyEngage.EnemyEngageWithYou,
    TagTypeEnemyEngage.EnemyEngageWithYouMultiple,
    TagTypeTimingAfter.TimingAfterEngageEnemy,
    TagTypeCondition.ConditionEngagedAlone,
  ],
});

/**
 * Cross-deck: USE a card or resource belonging to ANOTHER investigator — play a teammate's
 * card from their deck/discard (Flare, A Chance Encounter) or move resources between
 * investigators (Teamwork). NOT `deck-search-investigator`, which is helping a teammate
 * search their OWN deck (Old Book of Lore, No Stone Unturned = support, not cross-deck).
 */
export const compoundTagCrossDeck = defineCompound({
  type: CompoundTagType.CrossDeck,
  tags: [
    TagTypePlayArea.PlayAreaFromInvestigator,
    TagTypeGainResource.GainResourceMoveInvestigator,
  ],
});

/**
 * Seal: cards with "seal", as ArkhamDB tags them — seal any kind of chaos token on a card, spend /
 * release sealed tokens wherever they are (Hallow), resolve a sealed token instead of a revealed one,
 * or pay off sealing (The Codex of Ages, the TDC "Seal (X)" cycle, Premonition, Oculus Mortuum).
 */
export const compoundTagSeal = defineCompound({
  type: CompoundTagType.Seal,
  tags: [
    TagTypeChaosSeal.ChaosSealToken0,
    TagTypeChaosSeal.ChaosSealTokenPlus1,
    TagTypeChaosSeal.ChaosSealTokenAny,
    TagTypeChaosSeal.ChaosSealTokenAutoFail,
    TagTypeChaosSeal.ChaosSealTokenCultist,
    TagTypeChaosSeal.ChaosSealTokenElderSign,
    TagTypeChaosSeal.ChaosSealTokenElderThing,
    TagTypeChaosSeal.ChaosSealTokenSkull,
    TagTypeChaosSeal.ChaosSealTokenTablet,
    TagTypeChaosSeal.ChaosSealTokenBless,
    TagTypeChaosSeal.ChaosSealTokenCurse,
    TagTypeChaosSeal.ChaosSealRevealed,
    { type: TagTypeChaosTokenPool.ChaosSpendSealed, unless: { implied: true } },
    TagTypeChaosReveal.ChaosRevealSealedInstead,
    { type: TagTypeTimingAfter.TimingAfterSealCancelIgnoreToken, where: { seal: true } },
  ],
});

/** Doom control: keep doom from advancing the agenda — remove it, move it, or stop it counting / being placed (Mystifying Song, Moonlight Ritual, Fortune or Fate). The counterpart of Doom Adding. */
export const compoundTagDoomControl = defineCompound({
  type: CompoundTagType.DoomControl,
  tags: [
    TagTypeDoom.DoomRemove,
    TagTypeDoom.DoomMove,
    TagTypeDoom.DoomPreventAdvance,
    TagTypeDoom.DoomCannotBePlaced,
    TagTypeDoom.DoomNotCounted,
    TagTypeCancel.CancelDoom,
  ],
});

/**
 * Agenda doom: the agenda's own doom clock — doom taken off the agenda (Burn After Reading, Fickle
 * Fortune) or off any card in play, the agenda among them (Hallow), doom cancelled as it is placed on a
 * scenario card (Fortune or Fate), or the agenda kept from advancing (Mystifying Song). Doom on your
 * own cards or an enemy is Doom Control only.
 */
export const compoundTagAgendaDoom = defineCompound({
  type: CompoundTagType.AgendaDoom,
  tags: [
    { type: TagTypeDoom.DoomRemove, where: { from: "agenda" } },
    { type: TagTypeDoom.DoomRemove, where: { from: "any-card" } },
    TagTypeDoom.DoomPreventAdvance,
    { type: TagTypeCancel.CancelDoom, where: { target: "scenario-card" } },
  ],
});

/** Bless: adding, removing, sealing, counting or paying off [bless] tokens (Sister Mary). */
export const compoundTagBless = defineCompound({
  type: CompoundTagType.Bless,
  tags: [
    TagTypeChaosBag.ChaosBagAddBless,
    TagTypeChaosBag.ChaosBagRemoveBless,
    TagTypeChaosBag.ChaosBagReplace,
    TagTypeChaosSeal.ChaosSealTokenBless,
    TagTypeChaosReveal.ChaosRevealTokenBless,
    { type: TagTypeChaosTokenPool.ChaosBagCountCondition, unless: { token: "curse" } },
  ],
});

/** Curse: adding, removing, sealing, counting or paying off [curse] tokens. */
export const compoundTagCurse = defineCompound({
  type: CompoundTagType.Curse,
  tags: [
    TagTypeChaosBag.ChaosBagAddCurse,
    TagTypeChaosBag.ChaosBagRemoveCurse,
    TagTypeChaosBag.ChaosBagReplace,
    TagTypeChaosSeal.ChaosSealTokenCurse,
    TagTypeChaosReveal.ChaosRevealTokenCurse,
    { type: TagTypeChaosTokenPool.ChaosBagCountCondition, unless: { token: "bless" } },
  ],
});

/**
 * Doom play: places doom on your own side or on an enemy for a benefit, cleans it up, moves it, or plays
 * off of it (Marie Lambeau, Amina Zidane). Stalling the agenda or removing doom from it or from an enemy
 * is Doom Control, not this.
 */
export const compoundTagDoomPlay = defineCompound({
  type: CompoundTagType.DoomPlay,
  tags: [
    TagTypeCostOther.CostAddDoomSelf,
    { type: TagTypeDoom.DoomAdd, unless: { target: "agenda" } },
    { type: TagTypeDoom.DoomRemove, where: { from: "own-card" } },
    TagTypeDoom.DoomMove,
    TagTypeDoom.DoomCheck,
  ],
});

/**
 * Cancels a card or game effect, in those words: every cancel-* tag but chaos tokens, which are
 * cancel-chaos (Diana Stanley). Ignoring is Ignore Effect.
 */
export const compoundTagCancelEffect = defineCompound({
  type: CompoundTagType.CancelEffect,
  tags: [
    TagTypeCancel.CancelAttack,
    TagTypeCancel.CancelDamage,
    TagTypeCancel.CancelHorror,
    TagTypeCancel.CancelEncounterDraw,
    TagTypeCancel.CancelEncounterEffect,
    TagTypeCancel.CancelRevelation,
    TagTypeCancel.CancelFailedTestEffects,
    TagTypeCancel.CancelDoom,
    TagTypeCancel.CancelOwnEffect,
    TagTypeCancel.CancelWeaknessDraw,
  ],
});

/**
 * Ignores a card or game effect, in those words: an aspect of an effect, a keyword, what a location
 * triggers, attacks of opportunity (Diana Stanley). Chaos tokens are Ignore Token; ignoring a cost is
 * not ignoring an effect.
 */
export const compoundTagIgnoreEffect = defineCompound({
  type: CompoundTagType.IgnoreEffect,
  tags: [
    TagTypeIgnore.IgnoreDamage,
    TagTypeIgnore.IgnoreHorror,
    TagTypeIgnore.IgnoreLoseAction,
    TagTypeIgnore.IgnoreLoseResource,
    TagTypeIgnore.IgnoreDiscardFromHand,
    TagTypeIgnore.IgnoreUseInstead,
    { type: TagTypeEnemyRestriction.EnemyIgnoreKeyword, unless: { loses: true } },
    TagTypeLocationProperty.LocationIgnoreEffects,
    TagTypeAoo.AooIgnore,
  ],
});

/** Ignores a chaos token, its effects or its modifier, in those words (Agatha Crane, Oculus Mortuum). */
export const compoundTagIgnoreToken = defineCompound({
  type: CompoundTagType.IgnoreToken,
  tags: [
    TagTypeChaosEffect.ChaosEffectResolveChoose,
    TagTypeChaosEffect.ChaosEffectIgnoreEffect,
    TagTypeChaosEffect.ChaosEffectIgnoreModifier,
  ],
});

/**
 * Reveals chaos tokens itself (Voice of Ra) or more of them than a test asks for (Grotesque Statue):
 * everything that reveals extra tokens (Jacqueline Fine). Replacing one with another is not.
 */
export const compoundTagTokenReveal = defineCompound({
  type: CompoundTagType.TokenReveal,
  tags: [TagTypeChaosReveal.ChaosRevealManual, TagTypeChaosReveal.ChaosRevealMore],
});

/** Holds evidence (Darrell Simmons). */
export const compoundTagEvidence = defineCompound({
  type: CompoundTagType.Evidence,
  tags: [
    TagTypeUsesStarting.UsesStartingEvidence,
    { type: TagTypeUsesAccumulate.UsesAccumulate, where: { tokenName: "evidence" } },
  ],
});

/** Near death: better the more hurt you are, with little health or sanity left (Desperate Search, Sacrificial
 *  Doll), or scaling with the damage or horror on you (Fight or Flight, Rough). */
export const compoundTagNearDeath = defineCompound({
  type: CompoundTagType.NearDeath,
  tags: [
    { type: TagTypeCondition.ConditionSanity, where: { comparison: "max" } },
    { type: TagTypeCondition.ConditionHealth, where: { comparison: "max" } },
    { type: TagTypeCondition.ConditionDamageOnYou, unless: { comparison: "max" } },
    { type: TagTypeCondition.ConditionHorrorOnYou, unless: { comparison: "max" } },
  ],
});

/**
 * Evade Consequence: an enemy automatically evaded as a skill test's result, in ST.7 (Cheap Shot after
 * an attack, Breaking and Entering after an investigation, Stunning Blow). It counts as evading for
 * "after you evade" (Rita Young, Covert Ops), not as a successful evasion (Sticky Fingers). An automatic
 * evade with no test (Stray Cat) is not one.
 */
export const compoundTagEvadeConsequence = defineCompound({
  type: CompoundTagType.EvadeConsequence,
  tags: [TagTypeAuto.AutoEvade],
  onlyWith: [
    ...Object.values(TagTypeSkillTestCondition),
    ...Object.values(TagTypeSkillValue),
    ...Object.values(TagTypeTimingSkill),
  ],
});

/**
 * Clue Consequence: clues discovered as a skill test's result, in ST.7 (Interrogate after a parley,
 * Deduction after an investigation), which "after you discover clues" answers (Trish Scarborough). A
 * discovery with no test (Working a Hunch) is not one, nor one by an ability of its own beside a test
 * (`noTest`, Alton O'Connell).
 */
export const compoundTagClueConsequence = defineCompound({
  type: CompoundTagType.ClueConsequence,
  tags: [
    { type: TagTypeClueDiscover.ClueDiscoverYourLocation, unless: { noTest: true } },
    { type: TagTypeClueDiscover.ClueDiscoverConnectingLocation, unless: { noTest: true } },
    { type: TagTypeClueDiscover.ClueDiscoverAnyLocation, unless: { noTest: true } },
    TagTypeClueAdditional.ClueAdditionalThisLocation,
    TagTypeClueAdditional.ClueAdditionalOtherLocation,
  ],
  onlyWith: [
    ...Object.values(TagTypeSkillTestCondition),
    ...Object.values(TagTypeSkillValue),
    ...Object.values(TagTypeTimingSkill),
  ],
});

/**
 * Leaves play: a card leaving play in any way. A defeated card leaves play too, so "when ... is
 * defeated" (Rookie Cop) joins "when ... leaves play" (Key of Ys).
 */
export const compoundTagLeavesPlay = defineCompound({
  type: CompoundTagType.LeavesPlay,
  tags: [TagTypeTimingWhen.TimingWhenLeavesPlay, TagTypeTimingWhen.TimingWhenDefeated],
});

/**
 * Testless: a result with no skill test, so whatever your skills: clues, damage, evading, moving or
 * removing an enemy (Sneak Attack, Stray Cat, Lola Santiago). By the rules, an effect during skill test
 * timing is part of the test: "if this test is successful", or an amount succeeded or failed by,
 * resolves in ST.7 (Cheap Shot's evade, Long Shot's damage), and "automatically succeeds" still makes
 * the test (Toe to Toe), unlike "automatically evades" (Stray Cat). Such a card is left out, and so is
 * one waiting on a test's result first (Belly of the Beast after an evade, "Look what I found!" after a
 * failed one).
 */
export const compoundTagTestless = defineCompound({
  type: CompoundTagType.Testless,
  tags: [
    TagTypeClueDiscover.ClueDiscoverYourLocation,
    TagTypeClueDiscover.ClueDiscoverConnectingLocation,
    TagTypeClueDiscover.ClueDiscoverAnyLocation,
    TagTypeDamage.DamageToEnemyYourLocation,
    TagTypeDamage.DamageToEachEnemy,
    TagTypeDamage.DamageToEnemyConnectingLocation,
    TagTypeDamage.DamageToAttackingEnemy,
    TagTypeDamage.DamageToEngagedEnemy,
    TagTypeDamage.DamageToEvadedEnemy,
    TagTypeDamage.DamageRedirectAttack,
    TagTypeLocationMove.LocationMoveDamage,
    TagTypeAuto.AutoEvade,
    TagTypeLocationMove.LocationMoveEnemyDisplace,
    TagTypeEnemyMitigation.EnemyMitigationDefeat,
    TagTypeEnemyMitigation.EnemyMitigationDiscard,
  ],
  notWith: onATest,
});

/** Starts with uses of its own, "Uses (3 supplies)" (Canteen, Venturer), which playing it again renews. */
export const compoundTagUses = defineCompound({
  type: CompoundTagType.Uses,
  tags: Object.values(TagTypeUsesStarting),
});

/** Deck Progression: earns experience, banks victory points, or makes buying with it cheaper or free. */
export const compoundTagDeckProgression = defineCompound({
  type: CompoundTagType.DeckProgression,
  tags: [
    TagTypeCampaign.CampaignExperience,
    TagTypeVictory.VictoryDisplaySelf,
    TagTypeCampaign.CampaignUpgradeDiscount,
    TagTypeCampaign.CampaignPurchaseDiscount,
    TagTypeCampaign.CampaignUpgradeSheet,
  ],
});

/**
 * Precision: rewards succeeding by an exact amount, or adjusts the amount to reach it (Book of Verse).
 * A card that sets a failed test to a success by 0 (Scrape By, Lab Coat) only saves the test, so it is
 * not one.
 */
export const compoundTagPrecision = defineCompound({
  type: CompoundTagType.Precision,
  tags: [
    TagTypeSkillValue.SkillValueSucceedByExactly,
    { type: TagTypeSkillValue.SkillValueMarginAdjust, where: { on: "any" } },
    { type: TagTypeSkillValue.SkillValueMarginAdjust, where: { on: "success" }, unless: { set: true } },
  ],
});

/**
 * Automatic damage, as players call it: damage dealt without an attack of the card's own — without a
 * test, or an attack's damage sent elsewhere (Nathaniel Cho's events beside his Fights). Not damage
 * added to an attack (Vicious Blow, Custom Ammunition): that damage is the attack's.
 */
export const compoundTagAutomaticDamage = defineCompound({
  type: CompoundTagType.AutomaticDamage,
  tags: [
    { type: TagTypeDamage.DamageToEnemyYourLocation, unless: { ownFight: true } },
    { type: TagTypeDamage.DamageToEachEnemy, unless: { ownFight: true } },
    { type: TagTypeDamage.DamageToEnemyConnectingLocation, unless: { ownFight: true } },
    { type: TagTypeDamage.DamageToAttackingEnemy, unless: { ownFight: true } },
    { type: TagTypeDamage.DamageToEngagedEnemy, unless: { ownFight: true } },
    { type: TagTypeDamage.DamageToEvadedEnemy, unless: { ownFight: true } },
    TagTypeDamage.DamageRedirectAttack,
    { type: TagTypeDamage.DamageRedirectOwnAttack, unless: { ownFight: true } },
    TagTypeLocationMove.LocationMoveDamage,
  ],
});

/** Dreaming: the dreaming cards of Power of the Dreamlands and everything that works with dreams. */
export const compoundTagDreaming = defineCompound({
  type: CompoundTagType.Dreaming,
  tags: [
    TagTypeKeyword.KeywordDreaming,
    TagTypeDream.DreamRemove,
    TagTypeDream.DreamMove,
    TagTypeDream.DreamPlace,
    TagTypeDream.DreamFlipAsset,
    TagTypeDream.DreamCondition,
    TagTypeDream.DreamPlay,
  ],
});

/** Parley: parleys, and what works with parleying (Alessandra Zorzi). */
export const compoundTagParley = defineCompound({
  type: CompoundTagType.Parley,
  tags: [TagTypeActionBold.ActionBoldParley, TagTypeActionSupport.ActionSupportParley],
});

/**
 * Deck search: searches an investigator's deck or pays off being found by a search (Mandy Thompson,
 * beside the encounter deck's deck-search-encounter). Search is the wider family.
 */
export const compoundTagDeckSearch = defineCompound({
  type: CompoundTagType.DeckSearch,
  tags: [
    TagTypeDeckSearch.DeckSearchYou,
    TagTypeDeckSearch.DeckSearchInvestigator,
    TagTypeDeckSearch.DeckSearchReaction,
  ],
});

/** Every compound tag, in definition order. */
export const compoundTags: CompoundTagBase[] = registry;
