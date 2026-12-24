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
    "trait-gain": {
      /** The trait gained, in the card's words ("gains the [[Relic]] trait"). */
      trait: "text",
      /** The card itself gains it (Runic Axe's Heirloom). Without it, another card does (Enchant Weapon). */
      "self?": "yes",
    },
    "trait-support-ally": traitSupport,
    "trait-support-armor": traitSupport,
    "trait-support-charm": traitSupport,
    "trait-support-clothing": traitSupport,
    "trait-support-dreamlands": traitSupport,
    "trait-support-favor": traitSupport,
    "trait-support-firearm": traitSupport,
    "trait-support-fortune": traitSupport,
    "trait-support-illicit": traitSupport,
    "trait-support-innate": traitSupport,
    "trait-support-insight": traitSupport,
    "trait-support-item": traitSupport,
    "trait-support-melee": traitSupport,
    "trait-support-practiced": traitSupport,
    "trait-support-ranged": traitSupport,
    "trait-support-relic": traitSupport,
    "trait-support-ritual": traitSupport,
    "trait-support-science": traitSupport,
    "trait-support-spell": traitSupport,
    "trait-support-spirit": traitSupport,
    "trait-support-supply": traitSupport,
    "trait-support-tactic": traitSupport,
    "trait-support-talent": traitSupport,
    "trait-support-tarot": traitSupport,
    "trait-support-tome": traitSupport,
    "trait-support-tool": traitSupport,
    "trait-support-trap": traitSupport,
    "trait-support-trick": traitSupport,
    "trait-support-upgrade": traitSupport,
    "trait-support-weapon": traitSupport,
  },
  "classes-in-control": {
    "classes-in-control": {
      "reward?": ["combat", "damage", "resource", "wild-icon", "cost-reduction", "charge", "effect"],
    },
  },
  limit: {
    "limit-trait": {
      /** Such as "Composure" or "Trap". */
      trait: "text",
      /**
       * Each investigator's ("Limit 1 Mask per investigator", and "Limit 1 Composure in play", which counts
       * per investigator too), each location's ("Limit 1 Trap per location", or attached to one), or the deck's
       * ("Limit 1 Covenant per deck").
       */
      per: ["investigator", "location", "deck"],
    },
    "limit-self": {
      /** "Limit 1 per deck" (Occult Lexicon), "per investigator", "per location", "per asset" it attaches to, "per enemy". */
      per: ["deck", "investigator", "location", "asset", "enemy"],
    },
  },
});
