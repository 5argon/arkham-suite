import { defineParameters, defineCategory } from "../define.ts";

const testDifficulty = defineParameters({
  /** Amount the difficulty (target number) is changed by. "dynamic" for a dynamic amount. */
  value: "amount",
  /** Restrict to a specific action's tests (e.g. Fine Clothes = parley only). Omit = any test. */
  "action?": "test action",
});

const statsModBoostInTests = defineParameters({ value: "amount", "action?": "test action" });

const statsModBoostLasting = defineParameters({ value: "amount", "action?": "test action" });

const statsModBoostPassives = defineParameters({ value: "amount", "action?": "test action" });

export const tests = defineCategory({
  test: {
    "test-initiate-agility": { difficulty: "amount" },
    "test-initiate-combat": { difficulty: "amount" },
    "test-initiate-intellect": { difficulty: "amount" },
    "test-initiate-willpower": { difficulty: "amount" },
    "test-you-perform": {
      /** Only a test of that action: "during the next fight action you perform" (Snipe). */
      "action?": ["fight", "evade", "investigate"],
    },
    "test-on-treachery": {
      /** "After you succeed at a test on a treachery": a reward for having passed it (Holy Rosary). */
      "after?": "yes",
    },
    "test-repeat-failed": {},
  },
  "test-difficulty": {
    "test-difficulty-reduce": testDifficulty,
    "test-difficulty-increase": testDifficulty,
    /** "At least 2 higher than your base skill value" (Rise to the Occasion) is still higher-than-base-skill. */
    "test-difficulty-condition": { is: ["zero", "higher-than-base-skill"] },
  },
  "skill-test-condition": {
    "skill-test-condition-successful": {},
    "skill-test-condition-fail": { "penalty?": "yes" },
    "skill-test-condition-successful-during-an-attack": {},
    "skill-test-condition-successful-during-an-evade": {},
  },
  "skill-value": {
    "skill-value-succeed-by-exactly": { value: "amount" },
    "skill-value-succeed-by-or-more": { value: "amount" },
    "skill-value-succeed-by-dynamic": {},
    "skill-value-fail-by-exactly": { value: "amount" },
    "skill-value-fail-by-or-more": { value: "amount" },
    "skill-value-fail-by-or-less": { value: "amount" },
    "skill-value-fail-by-dynamic": {},
    "skill-value-margin-adjust": {
      on: ["success", "fail", "any"],
      /**
       * It sets the margin instead of moving it, "you succeed by 0, instead" (Lab Coat, Scrape By): it
       * never raises a success.
       */
      "set?": "yes",
    },
  },
  "stats-mod": {
    "stats-mod-add-stat": {
      /** The skill that is added. */
      from: "skill",
      /** Only for this action. */
      "action?": "test action",
      /**
       * Can be added to another investigator's test, not only yours (Double Team: your [agility] to the
       * performing investigator's attack). Support.
       */
      "toOthers?": "yes",
    },
    "stats-mod-boost-in-test-willpower": statsModBoostInTests,
    "stats-mod-boost-in-test-intellect": statsModBoostInTests,
    "stats-mod-boost-in-test-combat": statsModBoostInTests,
    "stats-mod-boost-in-test-agility": statsModBoostInTests,
    "stats-mod-boost-in-test-any": statsModBoostInTests,
    "stats-mod-boost-lasting-willpower": statsModBoostLasting,
    "stats-mod-boost-lasting-intellect": statsModBoostLasting,
    "stats-mod-boost-lasting-combat": statsModBoostLasting,
    "stats-mod-boost-lasting-agility": statsModBoostLasting,
    "stats-mod-boost-lasting-any": statsModBoostLasting,
    "stats-mod-boost-constant-willpower": statsModBoostPassives,
    "stats-mod-boost-constant-intellect": statsModBoostPassives,
    "stats-mod-boost-constant-combat": statsModBoostPassives,
    "stats-mod-boost-constant-agility": statsModBoostPassives,
    "stats-mod-boost-constant-any": statsModBoostPassives,
    "stats-mod-pump-resource": { valuePerPump: "number" },
    "stats-mod-pump-uses": { valuePerPump: "number", usesType: "text" },
    "stats-mod-from-resource": {
      /** Resources held per +1. */
      resourcesPerPoint: "number",
    },
    "stats-mod-set-base": {
      value: "number",
      /** Only for this action. */
      "action?": "test action",
    },
    "stats-mod-use-instead-of": {
      /** The skill that is used. */
      use: "skill",
      /** The skill it replaces. */
      insteadOf: "skill",
      /** Only for this action. */
      "action?": "test action",
    },
  },
  commit: {
    "commit-other-investigator": { "range?": ["your-location", "connecting", "any"] },
    "commit-from-non-hand": {
      "source?": ["deck-top", "discard", "attached"],
      /** Only this card itself ("You may commit Persistence to a skill test from your discard pile"). */
      "self?": "yes",
    },
    "commit-found-card": { "source?": ["own-deck", "investigator-discard"] },
    "commit-max": { "value?": "number" },
    "commit-benefits-performer": {},
    "commit-during-investigation": {},
    "commit-during-attack": {},
    "commit-during-evade": {},
    "commit-during-parley": {},
    /** Only a test of a basic action, which a parley never is. */
    "commit-during-basic-action": { "action?": ["fight", "investigate", "evade"] },
    "commit-count-condition": {},
    "commit-any-test": {},
    "commit-after-reveal": {},
  },
  "skill-icon": {
    "skill-icon-gain": {
      /** The icons go to another card (Minh Thi Phan, Moon Pendant), not to the one that says so (Leadership). */
      "other?": "yes",
    },
  },
  auto: {
    "auto-evade": {},
    "auto-success": {
      /**
       * Only a test of this action: an attack is a fight (One-Two Punch, Zeal), "an attack or evasion attempt" is
       * the tag once for each (Exploit Weakness). Left out for any test (Stroke of Luck, Justify the Means).
       */
      "action?": "test action",
    },
  },
});
