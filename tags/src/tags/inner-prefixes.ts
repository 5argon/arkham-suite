import type { TagPrefix } from "./index.ts";

/**
 * Inside a prefix, the tags whose names go on with the same words, shown together under that start: `cost-action-`
 * in `cost-`. A tag is in the inner prefix its name starts with, and the rest of its prefix's tags are in none. The
 * words about one are the `### <inner prefix>-*` section of its category's text. One level only: an inner prefix
 * never holds another, and none starts with another of the same prefix.
 */
export const innerPrefixes = {
  ability: ["ability-triggered"],
  action: ["action-bold"],
  cost: ["cost-action", "cost-effect", "cost-free", "cost-play", "cost-reaction"],
  location: ["location-move"],
  enemy: ["enemy-cannot", "enemy-engage", "enemy-gain", "enemy-mitigation", "enemy-value"],
  damage: ["damage-to"],
  target: ["target-enemy", "target-investigator"],
  "skill-value": ["skill-value-fail", "skill-value-succeed"],
  "stats-mod": ["stats-mod-boost-constant", "stats-mod-boost-in-test", "stats-mod-boost-lasting"],
  commit: ["commit-during"],
  chaos: ["chaos-bag", "chaos-downside", "chaos-reveal"],
  deck: ["deck-discard", "deck-draw", "deck-look", "deck-reveal", "deck-search", "deck-shuffle"],
  "play-area": ["play-area-into", "play-area-play"],
  uses: ["uses-support", "uses-x"],
  trait: ["trait-support"],
  heal: ["heal-damage", "heal-horror"],
  timing: ["timing-round", "timing-phase", "timing-skill", "timing-game"],
} as const satisfies { readonly [P in TagPrefix]?: readonly `${P}-${string}`[] };

/** Such as `cost-action`. */
export type InnerPrefix = (typeof innerPrefixes)[keyof typeof innerPrefixes][number];
