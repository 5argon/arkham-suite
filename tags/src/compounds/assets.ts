import { defineCompounds } from "../define.ts";
import { tagsStarting } from "../tags/index.ts";

export const assets = defineCompounds({
  "c-needs-asset": {
    tags: [
      "attach-asset",
      { type: "uses-support-ammo", unless: { choice: true } },
      { type: "uses-support-charge", unless: { choice: true } },
      { type: "uses-support-evidence", unless: { choice: true } },
      { type: "uses-support-secret", unless: { choice: true } },
      { type: "uses-support-supply", unless: { choice: true } },
      "ready-asset",
      { type: "action-activate-ignoring-cost", unless: { zone: "discard" } },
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
  "c-slot-change": {
    tags: [
      "slot-convert",
      "slot-share",
      "slot-ignore",
    ],
  },
  "c-uses": {
    tags: tagsStarting("uses-starting-"),
  },
  "c-evidence": {
    tags: [
      "uses-starting-evidence",
      { type: "uses-accumulate", where: { tokenName: "evidence" } },
    ],
  },
  "c-discards-itself": {
    tags: [
      "discard-from-play-self",
      "discard-from-play-self-no-uses",
      "cost-action-discard-self",
      "cost-free-discard-self",
      "cost-reaction-discard-self",
    ],
  },
  "c-leaves-play": {
    tags: ["timing-when-leaves-play", "timing-when-defeated"],
  },
});
