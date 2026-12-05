import { TagBase } from "../../base.js";

// Timing triggers that occur during specific periods
export enum TagTypeTimingDuring {
  TimingDuringYourTurn = "timing-during-your-turn",
  TimingPlayWindow = "timing-play-window",
}

interface TagTimingDuringBase extends TagBase {}

export interface TagTimingDuringYourTurn extends TagTimingDuringBase {
  type: TagTypeTimingDuring.TimingDuringYourTurn;
}

/**
 * Played only in a window, read off the text like Fast: "Play when you draw a non-weakness treachery"
 * (Ward of Protection), "Play after…", "Play only if…", "Play only as your first action", "Play during a
 * skill test", "Play immediately after…", "Play this card only after…" (Honed Instinct), "Play during your
 * turn only if…" (End of the Road). Not "Play only during your turn" (timing-during-your-turn) nor
 * "Play during any [fast] window", which any card played from hand can meet.
 */
export interface TagTimingPlayWindow extends TagTimingDuringBase {
  type: TagTypeTimingDuring.TimingPlayWindow;
}
