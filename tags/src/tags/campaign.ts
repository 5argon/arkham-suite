import { defineCategory } from "../define.ts";

export const campaign = defineCategory({
  campaign: {
    "campaign-experience": {},
    "campaign-purchase-discount": {},
    "campaign-upgrade-discount": {},
    "campaign-upgrade-sheet": {},
    "campaign-deck-swap-between-games": {},
  },
  customizable: {
    "customizable": {},
  },
  exile: {
    "exile-self": {},
  },
  "tarot-reading": {
    /**
     * Draws from the tarot reading deck of The Circle Undone, before each game: Observed. Not Tarot assets,
     * which are trait-support-tarot.
     */
    "tarot-reading": {},
  },
  trauma: {
    "trauma-suffer": {
      value: "amount",
      /** Left out when you choose ("2 total physical and/or mental trauma", In the Thick of It). */
      "kind?": ["physical", "mental"],
    },
    "trauma-remove": { value: "amount", "kind?": ["physical", "mental"] },
  },
  victory: {
    "victory-display-self": {},
    "victory-display-add-encounter": {},
  },
});
