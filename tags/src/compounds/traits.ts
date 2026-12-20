import { defineCompounds } from "../define.ts";

export const traits = defineCompounds({
  /** On arkham.life: Leo Anderson's allies. */
  "c-ally-support": {
    tags: [
      "trait-support-ally",
      "slot-additional-ally",
      { type: "ready-asset", where: { restrictedToTrait: "Ally" } },
      "buff-asset-health",
      "buff-asset-sanity",
    ],
  },
  "c-weapon-support": {
    tags: [
      "trait-support-weapon",
      "trait-support-firearm",
      "trait-support-melee",
      "trait-support-ranged",
    ],
  },
});
