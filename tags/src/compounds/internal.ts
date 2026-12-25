import { defineCompounds, type CompoundMember } from "../define.ts";
import { baseTagsStarting, type BaseTagType } from "../tags/index.ts";

/** Tags that put a card's effect on a skill test's steps or result. */
const onATestResult: (BaseTagType | CompoundMember)[] = [
  ...baseTagsStarting("timing-skill-").map((type) =>
    type === "timing-skill-st5-determine-skill-value"
      ? { type, note: "Every step of a skill test is here, so a card that acts when the skill value is determined joins once one is tagged. None is yet." }
      : type,
  ),
  ...baseTagsStarting("skill-test-condition-"),
  ...baseTagsStarting("skill-value-succeed-by-"),
  ...baseTagsStarting("skill-value-fail-by-"),
  "skill-value-margin-adjust",
];

/**
 * Sets of tags that other compounds name in their conditions (`onlyWith`, `notWith`), so a condition reads as one
 * idea instead of a long list. Not for finding cards: a card page leaves them out.
 */
/** The timing tags of an event a card answers, "when" or "after" it (Guard Dog, Roland Banks's window). */
const EVENT_TIMINGS = [
  "timing-enters-play",
  "timing-leaves-play",
  "timing-defeated",
  "timing-would-be-defeated",
  "timing-take-damage",
  "timing-take-horror",
  "timing-heal-damage",
  "timing-heal-horror",
  "timing-enemy-spawns-your-location",
  "timing-enemy-enters-location",
  "timing-enemy-attacks",
  "timing-engage-enemy",
  "timing-evade-enemy",
  "timing-successfully-evade-enemy",
  "timing-defeat-enemy",
  "timing-successfully-investigate",
  "timing-discover-clue",
  "timing-place-clue",
  "timing-fail-test",
  "timing-search-deck",
  "timing-draw-card",
  "timing-draw-self",
  "timing-play-card",
  "timing-discard-from-hand",
  "timing-seal-cancel-ignore-token",
] as const;

export const internal = defineCompounds({
  "c-internal-on-a-test-result": { tags: onATestResult },
  /** Those, and reactions to a test. `c-testless` leaves such a card out. */
  "c-internal-on-a-test": {
    tags: [
      ...onATestResult,
      "stats-mod-add-stat",
      "timing-evade-enemy",
      "timing-successfully-evade-enemy",
      "timing-fail-test",
      "timing-successfully-investigate",
    ],
  },
  /** A Fast card, a free, reaction or forced ability, or the window one answers (Roland Banks). */
  "c-internal-paid-by-no-action": {
    tags: ["keyword-fast", "ability-triggered-free", "ability-triggered-reaction", "ability-forced", ...EVENT_TIMINGS],
  },
});
