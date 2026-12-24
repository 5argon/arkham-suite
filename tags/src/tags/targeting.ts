import { defineCategory } from "../define.ts";

export const targeting = defineCategory({
  target: {
    "target-enemy-engaged-with-you": {},
    "target-enemy-not-engaged-with-you": {},
    "target-enemy-engaged-with-another": {},
    "target-enemy-your-location": {},
    "target-enemy-connecting-location": {},
    "target-enemy-attacking": {},
    "target-enemy-exhausted": {},
    "target-enemy-non-elite": {},
    "target-enemy-elite-weaker": {},
    "target-enemy-non-weakness": {},
    "target-enemy-trait": {
      /** Such as "Monster". */
      trait: "text",
    },
    "target-investigator-your-location": {},
    "target-investigator-connecting-location": {},
    "target-investigator-any-location": {},
    "target-ally-your-location": {},
  },
});
