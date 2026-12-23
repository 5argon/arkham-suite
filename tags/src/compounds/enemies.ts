import { defineCompounds } from "../define.ts";

export const enemies = defineCompounds({
  /**
   * On arkham.life: Left out of the events played as a bonus with nothing to wait for: Joe Diamond's
   * hunch, the top card of Norman Withers and Patrice Hathaway.
   */
  "c-enemy-handling": {
    tags: [
      "action-bold-fight",
      "action-bold-evade",
      "action-bold-engage",
      "auto-evade",
      "attach-enemy",
      "target-enemy-your-location",
      "target-enemy-connecting-location",
      "damage-to-enemy-your-location",
      "damage-to-enemy-connecting-location",
      "damage-to-each-enemy",
      "damage-to-evaded-enemy",
      "damage-to-engaged-enemy",
      "damage-to-attacking-enemy",
      "enemy-engage-with-you",
      "enemy-engage-with-you-multiple",
      "enemy-engage-disengage",
      "target-enemy-engaged-with-you",
      "enemy-evade-multiple",
      "target-enemy-exhausted",
      "target-enemy-attacking",
      "enemy-mitigation-defeat",
      "enemy-mitigation-back-to-encounter-deck",
      "enemy-mitigation-discard",
      "enemy-does-not-ready",
      "enemy-exhaust",
      "location-move-enemy-connecting-location",
      "location-move-enemy-any-location",
      "location-move-enemy-to-you",
      "location-move-enemy-swap",
      "location-move-enemy-toward",
      "enemy-value-health",
      "enemy-value-remaining-health",
      "enemy-value-fight",
      "enemy-value-evade",
      "enemy-value-damage",
      "enemy-value-horror",
      "enemy-value-fight-reduction",
      "enemy-value-evade-reduction",
      // "during the next fight action you perform" (Snipe)
      { type: "test-you-perform", where: { action: "fight" } },
    ],
  },
  "c-efficient-damage": {
    tags: [
      "damage-plus",
      // "instead of its standard damage, 1 per point you succeed by" (the Shotguns)
      "damage-instead-range",
      "damage-redirect-own-attack",
      "action-additional-attack",
    ],
  },
  /** On arkham.life: Nathaniel Cho's events, which damage without an attack of their own. */
  "c-automatic-damage": {
    tags: [
      { type: "damage-to-enemy-your-location", unless: { ownFight: true } },
      { type: "damage-to-each-enemy", unless: { ownFight: true } },
      { type: "damage-to-enemy-connecting-location", unless: { ownFight: true } },
      { type: "damage-to-attacking-enemy", unless: { ownFight: true } },
      { type: "damage-to-engaged-enemy", unless: { ownFight: true } },
      { type: "damage-to-evaded-enemy", unless: { ownFight: true } },
      "damage-redirect-attack",
      { type: "damage-redirect-own-attack", unless: { ownFight: true } },
      "damage-move-to-enemy",
    ],
  },
  "c-multi-enemy": {
    tags: [
      "damage-to-each-enemy",
      "damage-spread",
      "enemy-evade-multiple",
      "enemy-engage-with-you-multiple",
      { type: "enemy-engage-disengage", where: { fromAll: true } },
    ],
  },
  "c-off-stat-fight": {
    tags: [
      { type: "stats-mod-use-instead-of", where: { insteadOf: "combat" } },
      { type: "stats-mod-add-stat", where: { action: "fight" } },
    ],
  },
  "c-off-stat-evade": {
    tags: [
      { type: "stats-mod-use-instead-of", where: { insteadOf: "agility" } },
      { type: "stats-mod-add-stat", where: { action: "evade" } },
    ],
  },
  /** Every way of fighting, and what helps an attack by name, as `c-evade` is for evading. */
  "c-fight": {
    tags: [
      "action-bold-fight",
      { type: "action-take-immediate", where: { action: "fight" } },
      { type: "action-additional", where: { canOnlyBeUsedTo: "fight" } },
      // boosts for an attack, of any skill; a combat boost in general is c-combat-boost
      { type: "stats-mod-boost-in-test-combat", where: { action: "fight" } },
      { type: "stats-mod-boost-in-test-agility", where: { action: "fight" } },
      { type: "stats-mod-boost-in-test-intellect", where: { action: "fight" } },
      { type: "stats-mod-boost-in-test-willpower", where: { action: "fight" } },
      { type: "stats-mod-boost-in-test-any", where: { action: "fight" } },
      { type: "stats-mod-boost-constant-combat", where: { action: "fight" } },
      { type: "stats-mod-boost-constant-any", where: { action: "fight" } },
      { type: "stats-mod-boost-lasting-any", where: { action: "fight" } },
      { type: "stats-mod-add-stat", where: { action: "fight" } },
      "enemy-value-fight-reduction",
      "action-additional-attack",
    ],
  },
  "c-evade": {
    tags: [
      "action-bold-evade",
      { type: "action-take-immediate", where: { action: "evade" } },
      // an extra action only for evading (Finn Edwards)
      { type: "action-additional", where: { canOnlyBeUsedTo: "evade" } },
      // boosts for an evasion attempt (Trench Coat, String Along, Flashlight (3)), not any agility boost
      { type: "stats-mod-boost-constant-agility", where: { action: "evade" } },
      { type: "stats-mod-boost-constant-any", where: { action: "evade" } },
      { type: "stats-mod-boost-in-test-any", where: { action: "evade" } },
      { type: "stats-mod-add-stat", where: { action: "evade" } },
      { type: "test-difficulty-reduce", where: { action: "evade" } },
      "auto-evade",
      "enemy-evade-multiple",
      "enemy-value-evade-reduction",
      "enemy-engage-disengage",
    ],
  },
  /** On arkham.life: Lucius Galloway, who evades a lot. */
  "c-evade-payoff": {
    tags: [
      "timing-after-evade-enemy",
      "timing-after-successfully-evade-enemy",
    ],
  },
  /**
   * On arkham.life: Finn Edwards, Rita Young and Trish Scarborough, whose reactions follow an evade:
   * this counts an evade a test gives.
   */
  "c-evade-consequence": {
    tags: ["auto-evade"],
    onlyWith: ["c-internal-on-a-test-result"],
  },
  "c-engagement": {
    tags: [
      "enemy-engage-with-you",
      "enemy-engage-with-you-multiple",
      "timing-after-engage-enemy",
      "condition-engaged-alone",
    ],
  },
  "c-enemy-control": {
    tags: [
      "enemy-mitigation-discard",
      "enemy-mitigation-defeat",
      "enemy-mitigation-back-to-encounter-deck",
      "location-move-enemy-connecting-location",
      "location-move-enemy-any-location",
      "location-move-enemy-swap",
      "enemy-cannot-attack",
      "buff-cannot-attack-you",
      "buff-cannot-engage-you",
      // giving an enemy aloof so it won't engage you (Hiding Spot, Blackmail File)
      "enemy-gain-aloof",
      "enemy-cannot-move",
      "enemy-cannot-move-into-location",
      "enemy-does-not-ready",
      "enemy-exhaust",
      { type: "encounter-blank-text", where: { target: "enemy" } },
    ],
  },
  "c-enemy-location-control": {
    tags: [
      "location-move-enemy-connecting-location",
      "location-move-enemy-any-location",
      "location-move-enemy-to-you",
      "location-move-enemy-swap",
      "location-move-enemy-toward",
      "enemy-cannot-move",
      "enemy-cannot-move-into-location",
    ],
  },
  /**
   * On arkham.life: Calvin Wright near defeat, with cancel-damage and cancel-horror: what keeps him
   * alive without healing him.
   */
  "c-attack-mitigation": {
    tags: [
      "cancel-attack",
      "buff-cannot-attack-you",
      "enemy-cannot-attack",
      "damage-redirect-attack",
    ],
  },
  /** On arkham.life: Daniela Reyes and Hank Samson, who want to be attacked. */
  "c-pvp": {
    tags: [
      { type: "deal-damage-investigator", unless: { self: true } },
      { type: "deal-horror-investigator", unless: { self: true } },
    ],
  },
  "c-thorns": {
    tags: [
      "damage-to-attacking-enemy",
      "target-enemy-attacking",
      // an enemy at your location, on a card that answers an attack: Retribution
      { type: "damage-to-enemy-your-location", onlyWith: ["timing-when-enemy-attacks", "timing-after-enemy-attacks"] },
    ],
  },
});
