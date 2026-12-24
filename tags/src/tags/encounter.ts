import { defineCategory } from "../define.ts";

export const encounter = defineCategory({
  doom: {
    "doom-add": { "target?": ["own-card", "agenda", "enemy"] },
    "doom-remove": { from: ["own-card", "enemy", "agenda", "any-card"] },
    "doom-move": {},
    "doom-check": {},
    "doom-cannot-be-placed": { target: ["own-card", "agenda", "enemy"] },
    "doom-not-counted": {},
    "doom-prevent-advance": {},
  },
  encounter: {
    "encounter-offload": {},
    "encounter-blank-text": { target: ["enemy", "treachery"] },
  },
});
