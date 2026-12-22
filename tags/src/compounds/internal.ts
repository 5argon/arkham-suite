import { defineCompounds } from "../define.ts";
import { baseTagsStarting, type BaseTagType } from "../tags/index.ts";

/** Tags that put a card's effect on a skill test's steps or result. */
const onATestResult: BaseTagType[] = [
  ...baseTagsStarting("timing-skill-"),
  ...baseTagsStarting("skill-test-condition-"),
  ...baseTagsStarting("skill-value-succeed-by-"),
  ...baseTagsStarting("skill-value-fail-by-"),
  "skill-value-margin-adjust",
];

/**
 * Sets of tags that other compounds name in their conditions (`onlyWith`, `notWith`), so a condition reads as one
 * idea instead of a long list. Not for finding cards: a card page leaves them out.
 */
export const internal = defineCompounds({
  "c-internal-on-a-test-result": { tags: onATestResult },
  /** Those, and reactions to a test. `c-testless` leaves such a card out. */
  "c-internal-on-a-test": {
    tags: [
      ...onATestResult,
      "stats-mod-add-stat",
      "timing-after-evade-enemy",
      "timing-after-successfully-evade-enemy",
      "timing-after-fail-skill-test",
      "timing-after-successfully-investigate",
      "timing-when-would-fail-test",
    ],
  },
  /** A Fast card, a free, reaction or forced ability, or the window one answers (Roland Banks). */
  "c-internal-paid-by-no-action": {
    tags: ["keyword-fast", "ability-free", "ability-reaction", "ability-forced", ...baseTagsStarting("timing-after-"), ...baseTagsStarting("timing-when-")],
  },
});
