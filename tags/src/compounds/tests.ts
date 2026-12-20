import { defineCompounds } from "../define.ts";
import { onATest } from "./on-a-test.ts";

export const tests = defineCompounds({
  "c-test-initiate": {
    tags: [
      "test-initiate-agility",
      "test-initiate-combat",
      "test-initiate-intellect",
      "test-initiate-willpower",
    ],
  },
  "c-testless": {
    tags: [
      "clue-discover-your-location",
      "clue-discover-connecting-location",
      "clue-discover-any-location",
      "damage-to-enemy-your-location",
      "damage-to-each-enemy",
      "damage-to-enemy-connecting-location",
      "damage-to-attacking-enemy",
      "damage-to-engaged-enemy",
      "damage-to-evaded-enemy",
      "damage-redirect-attack",
      "location-move-damage",
      "auto-evade",
      "location-move-enemy-displace",
      "enemy-mitigation-defeat",
      "enemy-mitigation-discard",
    ],
    notWith: onATest,
  },
  "c-succeed-by": {
    tags: [
      "skill-value-succeed-by-dynamic",
      "skill-value-succeed-by-or-more",
      "skill-value-succeed-by-exactly",
      { type: "skill-value-margin-adjust", unless: { on: "fail" } },
    ],
  },
  "c-fail-by": {
    tags: [
      "skill-value-fail-by-dynamic",
      "skill-value-fail-by-or-less",
      "skill-value-fail-by-or-more",
      "skill-value-fail-by-exactly",
      { type: "skill-value-margin-adjust", unless: { on: "success" } },
    ],
  },
  "c-precision": {
    tags: [
      "skill-value-succeed-by-exactly",
      { type: "skill-value-margin-adjust", where: { on: "any" } },
      { type: "skill-value-margin-adjust", where: { on: "success" }, unless: { set: true } },
    ],
  },
  "c-fail-forward": {
    tags: [
      { type: "timing-after-fail-skill-test", unless: { penalty: true } },
      { type: "skill-test-condition-fail", unless: { penalty: true } },
      "test-repeat-failed",
      "cancel-failed-test-effects",
      { type: "skill-value-margin-adjust", where: { on: "fail" } },
      "skill-value-fail-by-exactly",
      "condition-failed-tests",
    ],
  },
  "c-difficulty-reduction": {
    tags: [
      "test-difficulty-reduce",
      "location-shroud-reduction",
      "enemy-value-fight-reduction",
      "enemy-value-evade-reduction",
    ],
  },
  "c-willpower-boost": {
    tags: [
      "stats-mod-boost-in-test-willpower",
      "stats-mod-boost-passive-willpower",
      "stats-mod-boost-lasting-willpower",
    ],
  },
  "c-intellect-boost": {
    tags: [
      "stats-mod-boost-in-test-intellect",
      "stats-mod-boost-passive-intellect",
      "stats-mod-boost-lasting-intellect",
    ],
  },
  "c-combat-boost": {
    tags: [
      "stats-mod-boost-in-test-combat",
      "stats-mod-boost-passive-combat",
      "stats-mod-boost-lasting-combat",
    ],
  },
  "c-agility-boost": {
    tags: [
      "stats-mod-boost-in-test-agility",
      "stats-mod-boost-passive-agility",
      "stats-mod-boost-lasting-agility",
    ],
  },
  "c-skill-value-boost": {
    tags: [
      "stats-mod-boost-in-test-any",
      "stats-mod-boost-passive-any",
      "stats-mod-boost-lasting-any",
    ],
  },
  "c-passive-boost": {
    tags: [
      "stats-mod-boost-passive-combat",
      "stats-mod-boost-passive-agility",
      "stats-mod-boost-passive-intellect",
      "stats-mod-boost-passive-willpower",
      "stats-mod-boost-passive-any",
    ],
  },
  "c-commit": {
    tags: [
      "commit-other-investigator",
      "commit-from-non-hand",
      "commit-fetch",
      "commit-count-condition",
      // icons for another card (Grisly Totem), not a skill's own (Leadership)
      { type: "skill-commit-gain-icon", where: { other: true } },
    ],
  },
});
