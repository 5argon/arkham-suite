import { defineCategory } from "../define.ts";

export const encounter = defineCategory({
  doom: {
    "doom-add": { "target?": ["own-card", "agenda", "enemy"] },
    "doom-check": {},
    "doom-remove": { from: ["own-card", "enemy", "agenda", "any-card"] },
    "doom-prevent-advance": {},
    "doom-move": {},
    "doom-cannot-be-placed": { target: ["own-card", "agenda", "enemy"] },
    "doom-not-counted": {},
  },
  encounter: {
    "encounter-offload": {},
    "encounter-blank-text": { target: ["enemy", "treachery"] },
  },
});
