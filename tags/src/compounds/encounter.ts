import { defineCompounds } from "../define.ts";

export const encounter = defineCompounds({
  "c-doom-control": {
    tags: [
      "doom-remove",
      "doom-move",
      "doom-prevent-advance",
      "doom-cannot-be-placed",
      "doom-not-counted",
      "doom-cancel",
    ],
  },
  "c-agenda-doom": {
    tags: [
      { type: "doom-remove", where: { from: "agenda" } },
      { type: "doom-remove", where: { from: "any-card" } },
      "doom-prevent-advance",
      { type: "doom-cancel", where: { target: "scenario-card" } },
    ],
  },
  /** On arkham.life: Amina Zidane and Marie Lambeau, who want doom on their cards. */
  "c-doom-play": {
    tags: [
      "cost-add-doom-self",
      { type: "doom-add", unless: { target: "agenda" } },
      { type: "doom-remove", where: { from: "own-card" } },
      "doom-move",
      "doom-check",
    ],
  },
  "c-treachery-handling": {
    tags: [
      "cancel-revelation",
      "discard-treachery-in-play",
      "cancel-encounter-effect",
      "cancel-encounter-draw",
      { type: "encounter-blank-text", where: { target: "treachery" } },
      // skipping the mythos "draw encounter cards" step (A Watchful Peace, Deliverance)
      "phase-skip",
      // acting when you would draw your encounter card, instead of it (On the Hunt, First Watch)
      { type: "timing-phase-mythos-draw-encounter", where: { timing: "before" } },
      // discarding an encounter card before anyone draws it (Scroll of the Pharaohs, Scroll of Secrets)
      "deck-discard-encounter",
      // handing your encounter card to another investigator ("You handle this one!")
      "encounter-offload",
      // taking another investigator's encounter card ("Let me handle this!", Martyr's Vambrace)
      "tank-redirect-encounter",
      // ignoring what an encounter card would make you do (Deny Existence)
      "ignore-damage",
      "ignore-horror",
      "ignore-lose-action",
      "ignore-lose-resource",
      "ignore-discard-from-hand",
      // a bonus for its test or a way through it (Tooth of Eztli, Pnakotic Manuscripts)
      { type: "test-on-treachery", unless: { after: true } },
    ],
  },
  "c-encounter-deck": {
    tags: [
      "deck-draw-encounter",
      "deck-look-encounter",
      "deck-reveal-encounter",
      "deck-search-encounter",
      "deck-discard-encounter",
    ],
  },
});
