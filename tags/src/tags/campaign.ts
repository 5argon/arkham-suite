import { defineTopic } from "../define.ts";

export const campaign = defineTopic({
  campaign: {
    "campaign-deck-swap-between-games": {},
    "campaign-experience": {},
    "campaign-upgrade-discount": {},
    "campaign-purchase-discount": {},
    "campaign-upgrade-sheet": {},
  },
  customizable: {
    "customizable": {},
  },
  exile: {
    "exile-self": {},
  },
  victory: {
    "victory-display-self": {},
    "victory-display-add-encounter": {},
  },
});
