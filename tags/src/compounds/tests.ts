import { defineCompounds } from "../define.ts";

export const tests = defineCompounds({
  /**
   * On arkham.life: Wilson Richards, who gets +1 skill value on a Tool's test, and Amina Zidane, whose
   * Word of Weal helps a test on an asset with doom. Left out of the Succeed By cards for an
   * investigation or an evade (Rex Murphy, Kymani Jones, Lucius Galloway), since its test is another
   * one.
   */
  "c-test-initiate": {
    tags: [
      "test-initiate-agility",
      "test-initiate-combat",
      "test-initiate-intellect",
      "test-initiate-willpower",
    ],
  },
  /** On arkham.life: Carson Sinclair and Preston Fairmont, whose skills are too low to test with. */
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
      "damage-move-to-enemy",
      "auto-evade",
      "location-move-enemy-connecting-location",
      "location-move-enemy-any-location",
      "location-move-enemy-swap",
      "enemy-mitigation-defeat",
      "enemy-mitigation-discard",
    ],
    notWith: ["c-internal-on-a-test"],
  },
  /**
   * On arkham.life: Winifred Habbamock, Rex Murphy, who wants to succeed an investigation by 2 or more,
   * and Kymani Jones and Lucius Galloway, who need a big evade.
   */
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
  /** On arkham.life: Lucius Galloway, who wants to succeed by an exact amount. */
  "c-precision": {
    tags: [
      "skill-value-succeed-by-exactly",
      { type: "skill-value-margin-adjust", where: { on: "any" } },
      { type: "skill-value-margin-adjust", where: { on: "success" }, unless: { set: true } },
    ],
  },
  /** On arkham.life: Stella Clark, who wants to fail. */
  "c-fail-benefit": {
    tags: [
      // failing, as it happens or once it has; "before", while it would fail, can still save the test (Lucky!)
      { type: "timing-fail-test", where: { timing: "when" }, unless: { penalty: true } },
      { type: "timing-fail-test", where: { timing: "after" }, unless: { penalty: true } },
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
      "stats-mod-boost-constant-willpower",
      { type: "stats-mod-boost-lasting-willpower", note: "Kept like the other three skills' lasting boosts. No card gives a lasting willpower-only boost yet." },
    ],
  },
  "c-intellect-boost": {
    tags: [
      "stats-mod-boost-in-test-intellect",
      "stats-mod-boost-constant-intellect",
      "stats-mod-boost-lasting-intellect",
    ],
  },
  "c-combat-boost": {
    tags: [
      "stats-mod-boost-in-test-combat",
      "stats-mod-boost-constant-combat",
      "stats-mod-boost-lasting-combat",
    ],
  },
  "c-agility-boost": {
    tags: [
      "stats-mod-boost-in-test-agility",
      "stats-mod-boost-constant-agility",
      "stats-mod-boost-lasting-agility",
    ],
  },
  "c-skill-value-boost": {
    tags: [
      "stats-mod-boost-in-test-any",
      "stats-mod-boost-constant-any",
      "stats-mod-boost-lasting-any",
    ],
  },
  "c-constant-boost": {
    tags: [
      "stats-mod-boost-constant-combat",
      "stats-mod-boost-constant-agility",
      "stats-mod-boost-constant-intellect",
      "stats-mod-boost-constant-willpower",
      "stats-mod-boost-constant-any",
    ],
  },
  "c-commit": {
    tags: [
      "commit-other-investigator",
      "commit-from-non-hand",
      "commit-found-card",
      "commit-count-condition",
      // icons for another card (Grisly Totem), not a skill's own (Leadership)
      { type: "skill-icon-gain", where: { other: true } },
    ],
  },
});
