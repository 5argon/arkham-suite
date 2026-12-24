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
    "customizable": {
      /** The card itself has an upgrade sheet (Runic Axe). Without it, it works with customizable cards (Refine). */
      "self?": "yes",
    },
  },
  exile: {
    "exile": {
      /** The card exiles itself (A Test of Will). Without it, it exiles another card or cares about exiled ones (Déjà Vu). */
      "self?": "yes",
    },
  },
  tarot: {
    /**
     * The Circle Undone's Tarot cards: a Tarot asset itself (The Moon • XVIII), with support a card that helps
     * them (Anna Kaslow, Moon Pendant, beside trait-support-tarot), with reading one that draws from the tarot
     * reading deck (Observed).
     */
    tarot: { "support?": "yes", "reading?": "yes" },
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
