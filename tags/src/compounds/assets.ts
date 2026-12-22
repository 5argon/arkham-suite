import { defineCompounds } from "../define.ts";
import { baseTagsStarting } from "../tags/index.ts";

export const assets = defineCompounds({
  /**
   * On arkham.life: Left out of the events played as a bonus with nothing to wait for: Joe Diamond's
   * hunch, the top card of Norman Withers and Patrice Hathaway.
   */
  "c-asset-handling": {
    tags: [
      "attach-asset",
      { type: "uses-support-ammo", unless: { choice: true } },
      { type: "uses-support-charge", unless: { choice: true } },
      { type: "uses-support-evidence", unless: { choice: true } },
      { type: "uses-support-secret", unless: { choice: true } },
      { type: "uses-support-supply", unless: { choice: true } },
      "ready-asset",
      { type: "action-trigger-ignoring-cost", unless: { zone: "discard" } },
      "control-your-card",
      { type: "play-area-to-hand", unless: { self: true } },
      { type: "cost-discard-card", where: { from: "play" }, unless: { optional: true } },
      { type: "tank-move-damage-horror", where: { scope: "offload" } },
    ],
    notWith: ["attach-investigator"],
  },
  "c-into-play": {
    tags: [
      "play-area-into-play-from-hand",
      "play-area-into-play-from-deck",
      "play-area-into-play-from-discard",
    ],
  },
  "c-additional-slot": {
    tags: [
      "slot-additional-accessory",
      "slot-additional-ally",
      "slot-additional-arcane",
      "slot-additional-hand",
      "slot-additional-tarot",
    ],
  },
  /**
   * Every way to fit more assets than the slots hold. c-additional-slot is the extra slots alone.
   */
  "c-slot-handling": {
    tags: [
      "slot-additional-accessory",
      "slot-additional-ally",
      "slot-additional-arcane",
      "slot-additional-hand",
      "slot-additional-tarot",
      "slot-ignore",
      "slot-share",
      "slot-convert",
    ],
  },
  /**
   * On arkham.life: William Yorick, who plays assets again, and Dexter Drake, whose returned asset comes
   * back full. Left out of Wilson Richards's Ad Hoc assets, which never run dry.
   */
  "c-uses": {
    tags: baseTagsStarting("uses-x-"),
  },
  /** On arkham.life: Darrell Simmons's evidence. */
  "c-evidence": {
    tags: [
      "uses-x-evidence",
      { type: "uses-accumulate", where: { tokenName: "evidence" } },
    ],
  },
  /**
   * On arkham.life: William Yorick, who plays again what he discards, and Kate Winthrop, whose moved
   * clue drops when a Science or Tool asset leaves play.
   */
  "c-discards-itself": {
    tags: [
      "discard-from-play-self",
      "discard-from-play-self-no-uses",
      "cost-action-discard-self",
      "cost-free-discard-self",
      "cost-reaction-discard-self",
      "cost-effect-discard-self",
    ],
  },
  "c-leaves-play": {
    tags: ["timing-when-leaves-play", "timing-when-defeated"],
  },
});
