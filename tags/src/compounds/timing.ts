import { defineCompounds } from "../define.ts";

export const timing = defineCompounds({
  /**
   * A lasting effect, as the rulebook has it (1.089): something that stays in effect for a duration, until the
   * end of the turn, phase, round or game, or until your next test. Not one for this test only, which nearly
   * every test effect is.
   */
  "c-lasting-effect": {
    tags: [
      "duration-until-end-turn",
      "duration-until-end-phase",
      "duration-until-end-round",
      "duration-until-end-game",
      "duration-enemy-phase",
      "duration-next",
      "stats-mod-boost-lasting-any",
      "stats-mod-boost-lasting-agility",
      "stats-mod-boost-lasting-combat",
      "stats-mod-boost-lasting-intellect",
    ],
  },
});
