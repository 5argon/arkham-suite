import { defineCompounds } from "../define.ts";

export const actions = defineCompounds({
  /**
   * On arkham.life: Wilson Richards, who gets +1 skill value on a Tool's test, and Amina Zidane, whose
   * Word of Weal helps a test on an asset with doom.
   */
  "c-test-action": {
    tags: [
      "action-bold-fight",
      "action-bold-investigate",
      "action-bold-evade",
    ],
  },
  /** On arkham.life: "Skids" O'Toole, André Patel and Kymani Jones, who use extra actions. */
  "c-extra-actions": {
    tags: [
      "action-additional",
      // actions outside the order of the turn (Quick Thinking, Haste)
      "action-take-immediate",
    ],
  },
  "c-action-compression": {
    tags: [
      "action-activate-ignoring-cost",
      "action-activate-from-hand",
      "action-additional-attack",
      "ready-self",
      "ready-asset",
    ],
  },
  /** On arkham.life: Alessandra Zorzi, who parleys. */
  "c-parley": {
    tags: ["action-bold-parley", "action-support-parley"],
  },
});
