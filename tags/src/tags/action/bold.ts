import { TagBase } from "../../base.js";

export enum TagTypeActionBold {
  ActionBoldFight = "action-bold-fight",
  ActionBoldEngage = "action-bold-engage",
  ActionBoldEvade = "action-bold-evade",
  ActionBoldInvestigate = "action-bold-investigate",
  ActionBoldMove = "action-bold-move",
  ActionBoldParley = "action-bold-parley",
  ActionBoldResign = "action-bold-resign",
}

/**
 * An ability that performs the action, bold on the card ("<b>Fight.</b>"). Read off the text when the
 * JSON is compiled (`src/derived.ts`); write one only for an ability that performs the action without
 * the bold word (Doppelgänger, Hold Up, Beguile). That is the same action, but its test is not "on" that
 * card (Grounded's [free] can't help a Doppelgänger evasion). A card that has you TAKE the action is
 * action-take-immediate.
 */
interface TagActionBoldBase extends TagBase {
  /** The icon of the ability the bold action is on, read off the text: "[fast] … <b>Fight.</b>" (Luger
   *  P08) is fast. Without it the action is on no such ability (an event's, a skill's). */
  on?: "action" | "fast" | "reaction" | "free";
}

export interface TagActionBoldFight extends TagActionBoldBase {
  type: TagTypeActionBold.ActionBoldFight;
}

export interface TagActionBoldEngage extends TagActionBoldBase {
  type: TagTypeActionBold.ActionBoldEngage;
}

export interface TagActionBoldEvade extends TagActionBoldBase {
  type: TagTypeActionBold.ActionBoldEvade;
}

export interface TagActionBoldInvestigate extends TagActionBoldBase {
  type: TagTypeActionBold.ActionBoldInvestigate;
}

export interface TagActionBoldMove extends TagActionBoldBase {
  type: TagTypeActionBold.ActionBoldMove;
}

export interface TagActionBoldParley extends TagActionBoldBase {
  type: TagTypeActionBold.ActionBoldParley;
}

export interface TagActionBoldResign extends TagActionBoldBase {
  type: TagTypeActionBold.ActionBoldResign;
}
