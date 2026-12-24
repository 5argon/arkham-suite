import { defineCompounds } from "../define.ts";

export const protection = defineCompounds({
  /** On arkham.life: Carson Sinclair and Preston Fairmont, who help the others best. */
  "c-support": {
    tags: [
      "deck-draw-investigator",
      { type: "deck-search-investigator", unless: { yours: true } },
      "deck-look-investigator",
      "deck-reveal-investigator",
      "heal-damage-investigator",
      "heal-horror-investigator",
      { type: "heal-damage-ally", unless: { yours: true } },
      { type: "heal-horror-ally", unless: { yours: true } },
      // the performing investigator may be another player (Survival Instinct, Eureka!, Take Heart)
      "location-move-investigator-performer",
      "commit-benefits-performer",
      // moving an investigator you choose (Shortcut), and giving one an action (Guidance, Lifeline)
      "location-move-investigator-any",
      { type: "action-additional", where: { target: "investigator" } },
      { type: "action-take-immediate", where: { target: "investigator" } },
      // taking hits for others, and of the moves only those between investigators
      "tank-redirect-attack",
      "tank-redirect-encounter",
      "tank-redirect-damage-horror",
      { type: "tank-move-damage-horror", where: { scope: "cross-investigator" } },
      // giving a teammate resources, or committing to a teammate's test
      "gain-resource-investigator",
      "commit-other-investigator",
      // your skill added to another investigator's test (Double Team)
      { type: "stats-mod-add-stat", where: { toOthers: true } },
      // canceling an attack on another investigator at your location (Dodge, Bulwark)
      { type: "cancel-attack", where: { others: true } },
      // helping an investigator wherever they are (Ward of Protection (2), Money Talks (2))
      "target-investigator-any-location",
    ],
  },
  /**
   * On arkham.life: Daniela Reyes's healing, and Mark Harrigan, who heals to take more damage. Left out
   * of what pays back for being hurt (Hank Samson, Isabelle Barnes, Marie Lambeau).
   */
  "c-heal-damage": {
    tags: [
      "heal-damage-you",
      "heal-damage-investigator",
      "heal-damage-ally",
      "heal-damage-self",
    ],
  },
  /**
   * On arkham.life: Left out of what pays back for being hurt (Hank Samson, Isabelle Barnes, Marie
   * Lambeau).
   */
  "c-heal-horror": {
    tags: [
      "heal-horror-you",
      "heal-horror-investigator",
      "heal-horror-ally",
      "heal-horror-self",
    ],
  },
  "c-heal-ally": {
    tags: [
      "heal-damage-ally",
      "heal-horror-ally",
    ],
  },
  /** On arkham.life: Calvin Wright, who gets stronger near defeat. */
  "c-critical": {
    tags: [
      { type: "condition-sanity", where: { comparison: "max" } },
      { type: "condition-health", where: { comparison: "max" } },
      { type: "condition-damage-on-you", unless: { comparison: "max" } },
      { type: "condition-horror-on-you", unless: { comparison: "max" } },
    ],
  },
  /**
   * On arkham.life: Calvin Wright and Daniela Reyes, who take hits for the team. Left out of what keeps
   * Calvin alive near defeat.
   */
  "c-tank": {
    tags: [
      "tank-redirect-attack",
      "tank-redirect-encounter",
      "tank-redirect-damage-horror",
      // scope "self" (Tommy Muldoon) protects no one else
      { type: "tank-move-damage-horror", where: { scope: "cross-investigator" } },
    ],
  },
  /**
   * On arkham.life: Diana Stanley, whose ability puts a card that cancels beneath her (with her Twilight
   * Blade's skills).
   */
  "c-cancel-effect": {
    tags: [
      "cancel-attack",
      "cancel-damage",
      "cancel-horror",
      "cancel-encounter-draw",
      "cancel-encounter-effect",
      "cancel-revelation",
      "cancel-failed-test-effects",
      "cancel-doom",
      "cancel-own-effect",
      "cancel-weakness-draw",
    ],
  },
  /**
   * On arkham.life: Diana Stanley, whose ability puts a card that ignores beneath her (with her Twilight
   * Blade's skills).
   */
  "c-ignore-effect": {
    tags: [
      "ignore-damage",
      "ignore-horror",
      "ignore-lose-action",
      "ignore-lose-resource",
      "ignore-discard-from-hand",
      "ignore-use-instead-of",
      { type: "enemy-ignore-keyword", unless: { loses: true } },
      "location-ignore-effects",
      "aoo-ignore",
    ],
  },
});
