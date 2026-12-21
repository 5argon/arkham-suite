import { baseTagsStarting, type BaseTagType } from "../tags/index.ts";

/** Tags that put a card's effect on a skill test's steps or result. */
export const onAResult: BaseTagType[] = [
  ...baseTagsStarting("timing-skill-"),
  ...baseTagsStarting("skill-test-condition-"),
  ...baseTagsStarting("skill-value-succeed-by-"),
  ...baseTagsStarting("skill-value-fail-by-"),
  "skill-value-margin-adjust",
];

/** Those, and reactions to a test. `c-testless` leaves such a card out. */
export const onATest: BaseTagType[] = [
  ...onAResult,
  "stats-mod-add-stat",
  "timing-after-evade-enemy",
  "timing-after-successfully-evade-enemy",
  "timing-after-fail-skill-test",
  "timing-after-successfully-investigate",
  "timing-when-would-fail-test",
];
