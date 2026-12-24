import { defineParameters, defineCategory } from "../define.ts";

const condition = defineParameters({
  /** Whether the threshold is an at-least (`min`) or at-most (`max`) gate. */
  comparison: ["min", "max"],
  /** The threshold the investigator's current self-state is compared against. */
  value: "number",
});

export const timing = defineCategory({
  timing: {
    "timing-round-begins": { timing: "timing" },
    "timing-round-ends": { timing: "timing" },
    "timing-phase-mythos-begins": { timing: "timing" },
    "timing-phase-mythos-place-doom": { timing: "timing" },
    "timing-phase-mythos-check-doom": { timing: "timing" },
    "timing-phase-mythos-draw-encounter": { timing: "timing" },
    "timing-phase-mythos-ends": { timing: "timing" },
    "timing-phase-investigation-begins": { timing: "timing" },
    "timing-phase-investigation-turn-begins": { timing: "timing" },
    "timing-phase-investigation-take-action": { timing: "timing" },
    "timing-phase-investigation-turn-ends": { timing: "timing" },
    "timing-phase-investigation-ends": { timing: "timing" },
    "timing-phase-enemy-begins": { timing: "timing" },
    "timing-phase-enemy-hunter-move": { timing: "timing" },
    "timing-phase-enemy-attacks": { timing: "timing" },
    "timing-phase-enemy-ends": { timing: "timing" },
    "timing-phase-upkeep-begins": { timing: "timing" },
    "timing-phase-upkeep-reset-actions": { timing: "timing" },
    "timing-phase-upkeep-ready-cards": { timing: "timing" },
    "timing-phase-upkeep-draw-resource": { timing: "timing" },
    "timing-phase-upkeep-check-hand-size": { timing: "timing" },
    "timing-phase-upkeep-ends": { timing: "timing" },
    "timing-skill-st1-determine-skill-type": { timing: "timing" },
    "timing-skill-st2-commit-cards": { timing: "timing" },
    "timing-skill-st3-reveal-chaos-token": { timing: "timing" },
    "timing-skill-st4-apply-chaos-effect": { timing: "timing" },
    "timing-skill-st5-determine-skill-value": { timing: "timing" },
    "timing-skill-st6-determine-result": { timing: "timing" },
    "timing-skill-st7-apply-results": { timing: "timing" },
    "timing-skill-st8-test-ends": { timing: "timing" },
    "timing-enters-play": { timing: "timing" },
    "timing-leaves-play": { timing: "timing" },
    "timing-defeated": { timing: "timing" },
    "timing-would-be-defeated": {
      timing: "timing",
      /** An asset would be defeated, not you (Oathsworn). */
      "asset?": "yes",
    },
    "timing-take-damage": {
      timing: "timing",
      "source?": ["enemy-attack"],
      /**
       * Only damage on this card itself counts, "placed on / assigned to / dealt to [this card]" (Guard
       * Dog, Detective Sherman, Armor of Ardennes): direct damage, which goes on you, never triggers it.
       */
      "self?": "yes",
      /**
       * What the trigger does is bad for you, a Forced test or limit (Enchanted Armor, Miskatonic
       * Archaeology Funding): no payoff for being hurt.
       */
      "penalty?": "yes",
    },
    "timing-take-horror": {
      timing: "timing",
      "source?": ["enemy-attack"],
      /**
       * Only horror on this card itself counts (Cloak of Resonance, Guard Dog): direct horror never
       * triggers it.
       */
      "self?": "yes",
      /**
       * What the trigger does is bad for you, a Forced test or limit (Enchanted Armor, Miskatonic
       * Archaeology Funding): no payoff for being hurt.
       */
      "penalty?": "yes",
    },
    "timing-heal-damage": { timing: "timing" },
    "timing-heal-horror": { timing: "timing" },
    "timing-enemy-spawns-your-location": { timing: "timing" },
    "timing-enemy-enters-location": { timing: "timing" },
    "timing-enemy-attacks": { timing: "timing" },
    "timing-engage-enemy": { timing: "timing" },
    "timing-evade-enemy": { timing: "timing" },
    "timing-successfully-evade-enemy": { timing: "timing" },
    "timing-defeat-enemy": { timing: "timing" },
    "timing-successfully-investigate": { timing: "timing" },
    "timing-discover-clue": { timing: "timing" },
    "timing-place-clue": { timing: "timing" },
    "timing-fail-test": {
      timing: "timing",
      /** What the trigger does is bad for you (Marcus Sengstacke's horror). */
      "penalty?": "yes",
    },
    "timing-search-deck": { timing: "timing" },
    "timing-draw-card": { timing: "timing" },
    "timing-draw-self": { timing: "timing" },
    "timing-play-card": {
      timing: "timing",
      /** The played card's trait, e.g. "Spell", "Item", "Tactic". */
      "trait?": "text",
      /** The played card's type, when the trigger keys on type instead of trait. */
      "cardType?": ["event", "asset", "skill"],
    },
    "timing-discard-from-hand": {
      timing: "timing",
      /** Only this card being discarded ("After you discard Moonstone from your hand"). */
      "self?": "yes",
    },
    "timing-seal-cancel-ignore-token": {
      timing: "timing",
      /** Sealing a token is one of the ways (not Jacqueline Fine, who only looks for canceled and ignored). */
      "seal?": "yes",
    },
    "timing-during-your-turn": {},
    "timing-play-when": {},
    "timing-game-draw-opening-hands": {},
    "timing-game-begins": {},
    "timing-game-ends": {},
  },
  duration: {
    "duration-next": {
      /**
       * The "next" must happen within this window, or the effect lapses; omit when unbounded (The Red
       * Clock).
       */
      "window?": ["turn", "phase", "round"],
    },
    "duration-until-end-turn": {},
    "duration-until-end-phase": {},
    "duration-until-end-round": {},
    "duration-until-end-game": {},
    "duration-enemy-phase": {},
  },
  "delayed-effect": {
    /**
     * The effect sets up something to happen later, on its own, as the rulebook's delayed effects (1.039): "return it
     * to your hand at the end of your turn" (Sleight of Hand). Not one when the current test ends, which nearly
     * every test card does, nor a printed Forced ability.
     */
    "delayed-effect": { at: ["end-of-turn", "end-of-round", "end-of-phase", "next-phase", "end-of-game"] },
  },
  phase: {
    "phase-skip": {},
    "phase-repeat": {},
  },
  condition: {
    "condition-health": condition,
    "condition-sanity": condition,
    "condition-damage-on-you": { "comparison?": ["min", "max"], "value?": "number" },
    "condition-horror-on-you": { "comparison?": ["min", "max"], "value?": "number" },
    "condition-damage-horror-taken": {},
    "condition-resource": condition,
    "condition-clue-held": {
      /** Leave out when it scales. */
      "comparison?": ["min", "max"],
      /** Leave out when it scales. */
      "value?": "number",
    },
    "condition-hand-size": {
      /**
       * "min" = more cards in hand is better (Higher Education's 5 or more, Extensive Research's discount),
       * "max" = fewer is better (Discipline, Last Chance, Feed the Mind's excess horror).
       */
      comparison: ["min", "max"],
      /** Left out when the effect grows with each card in hand. */
      "value?": "number",
    },
    "condition-actions": {
      /** Which actions count. */
      span: ["turn", "round", "phase", "ability"],
      /** More actions work against you (Take the Initiative loses a [wild] for each). */
      "penalty?": "yes",
    },
    "condition-engaged-alone": {},
    "condition-copies": { "zone?": ["in-play", "hand", "discard", "committed"], "of?": ["self", "chosen"] },
    "condition-assets-defeated": {},
    "condition-failed-tests": {},
    "condition-additional-tokens-revealed": {},
  },
});
