import { defineParameters, defineCategory } from "../define.ts";

const traitSupport = defineParameters({
  /**
   * The card type the text names right after the trait: "[[Weapon]] asset" (Prepared for the Worst),
   * "[[Spell]] event" (Ritual Dagger), "[[Practiced]] skill". Left out when the text says "card" or names
   * no type (Arcane Initiate's "[[Spell]] card").
   */
  "cardType?": ["asset", "event", "skill"],
});

export const traits = defineCategory({
  trait: {
    "trait-gain-relic": {},
    "trait-support-tome": traitSupport,
    "trait-support-firearm": traitSupport,
    "trait-support-melee": traitSupport,
    "trait-support-ranged": traitSupport,
    "trait-support-spell": traitSupport,
    "trait-support-insight": traitSupport,
    "trait-support-tactic": traitSupport,
    "trait-support-relic": traitSupport,
    "trait-support-spirit": traitSupport,
    "trait-support-practiced": traitSupport,
    "trait-support-innate": traitSupport,
    "trait-support-illicit": traitSupport,
    "trait-support-supply": traitSupport,
    "trait-support-weapon": traitSupport,
    "trait-support-science": traitSupport,
    "trait-support-ally": traitSupport,
    "trait-support-trick": traitSupport,
    "trait-support-item": traitSupport,
    "trait-support-fortune": traitSupport,
    "trait-support-charm": traitSupport,
    "trait-support-armor": traitSupport,
    "trait-support-tool": traitSupport,
    "trait-support-talent": traitSupport,
    "trait-support-tarot": traitSupport,
    "trait-support-upgrade": traitSupport,
  },
  multiclass: {
    "multiclass-class-count": {
      "reward?": ["combat", "damage", "resource", "wild-icon", "cost-reduction", "charge", "effect"],
    },
  },
  limit: {
    "limit-in-play": {
      /** Such as "Composure" or "Trap". */
      trait: "text",
      count: "number",
      "per?": ["in-play", "location"],
    },
  },
});
