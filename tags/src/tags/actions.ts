import { defineParameters, defineCategory } from "../define.ts";

const actionBold = defineParameters({
  /**
   * The triggered ability the bold action is on, read off the text: "[fast] … <b>Fight.</b>" (Luger
   * P08) is free. Without it the action is on no such ability (an event's, a skill's).
   */
  "trigger?": ["action", "free", "reaction"],
});

export const actions = defineCategory({
  ability: {
    "ability-triggered-action": {},
    "ability-triggered-free": {},
    "ability-triggered-reaction": {},
    "ability-forced": {},
    "ability-revelation": {},
  },
  action: {
    "action-additional": {
      "canOnlyBeUsedTo?": "action",
      /** Assume 1 action if not specified. */
      "value?": "number",
      /**
       * Who receives the additional action(s): "self" (default) or a chosen "investigator" (e.g. Guidance,
       * Lifeline). Omit for self.
       */
      "target?": ["self", "investigator"],
    },
    "action-additional-attack": {
      /**
       * The most damage one enemy can take from all of the card's attacks, each attack's 1 and its bonuses, when
       * every test succeeds and every optional cost is paid: One-Two Punch 3. "dynamic" when it depends on
       * another card or on how many times you repeat (Flurry of Blows).
       */
      totalDamage: "amount",
    },
    "action-take-immediate": {
      /** Who takes the immediate action: "self" (default) or a chosen "investigator" (The Stars Are Right). */
      "target?": ["self", "investigator"],
      /**
       * The action it has to be, one tag for each it names (Eon Chart's move, evade or investigate). A card
       * giving the action has no ability of that action itself, so it carries no action-bold-*.
       */
      "action?": "action",
    },
    "action-gain-fast": {},
    "action-trigger-ignoring-cost": {
      /** The asset is in that zone, not in play, "an asset in your discard pile" (Pushed to the Limit). */
      "zone?": ["discard"],
    },
    "action-trigger-from-hand": {
      /** True when activating discards the card instead of exhausting it. */
      "discardInstead?": "yes",
    },
    "action-lose": {},
    "action-end-turn": {},
    "action-support-parley": {},
    "action-bold-investigate": actionBold,
    "action-bold-move": actionBold,
    "action-bold-fight": actionBold,
    "action-bold-engage": actionBold,
    "action-bold-evade": actionBold,
    "action-bold-parley": actionBold,
    "action-bold-resign": actionBold,
  },
  keyword: {
    "keyword-fast": {},
    "keyword-permanent": {},
    "keyword-exceptional": {},
    "keyword-myriad": {},
    "keyword-researched": {},
    "keyword-starting": {},
    "keyword-dreaming": { value: "number" },
    "keyword-reward": {},
    "keyword-bonded": {},
  },
  "as-if": {
    /** The card says "as if": something resolves as if the game state were different (rulebook 1.012). */
    "as-if": {
      /** What it treats as different: where you are, that you are engaged, that a card is in your hand, and so on. */
      alters: { several: ["location", "engaged", "connected", "in-hand", "your-turn", "blank", "revealed", "tokens", "token", "value", "card"] },
    },
  },
  aoo: {
    "aoo-no-provoke": { "action?": "test action" },
    "aoo-ignore": {},
  },
});
