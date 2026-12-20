import { defineCompounds } from "../define.ts";

export const protection = defineCompounds({
  "c-support": {
    tags: [
      "deck-draw-investigator",
      { type: "deck-search-investigator", unless: { yours: true } },
      "deck-look-investigator",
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
      { type: "stats-mod-add-stat", where: { other: true } },
      // canceling an attack on another investigator at your location (Dodge, Bulwark)
      { type: "cancel-attack", where: { others: true } },
    ],
  },
  "c-heal-damage": {
    tags: [
      "heal-damage-you",
      "heal-damage-investigator",
      "heal-damage-ally",
      "heal-damage-self",
    ],
  },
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
  "c-near-death": {
    tags: [
      { type: "condition-sanity", where: { comparison: "max" } },
      { type: "condition-health", where: { comparison: "max" } },
      { type: "condition-damage-on-you", unless: { comparison: "max" } },
      { type: "condition-horror-on-you", unless: { comparison: "max" } },
    ],
  },
  "c-protector-tank": {
    tags: [
      "tank-redirect-attack",
      "tank-redirect-encounter",
      "tank-redirect-damage-horror",
      // scope "self" (Tommy Muldoon) protects no one else
      { type: "tank-move-damage-horror", where: { scope: "cross-investigator" } },
    ],
  },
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
  "c-ignore-effect": {
    tags: [
      "ignore-damage",
      "ignore-horror",
      "ignore-lose-action",
      "ignore-lose-resource",
      "ignore-discard-from-hand",
      "ignore-use-instead",
      { type: "enemy-ignore-keyword", unless: { loses: true } },
      "location-ignore-effects",
      "aoo-ignore",
    ],
  },
});
