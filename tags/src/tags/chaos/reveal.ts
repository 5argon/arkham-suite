import { TagBase } from "../../base.js";

export enum TagTypeChaosReveal {
  ChaosRevealTokenAutoFail = "chaos-reveal-token-auto-fail",
  ChaosRevealTokenBless = "chaos-reveal-token-bless",
  ChaosRevealTokenCultist = "chaos-reveal-token-cultist",
  ChaosRevealTokenCurse = "chaos-reveal-token-curse",
  ChaosRevealTokenElderSign = "chaos-reveal-token-elder-sign",
  ChaosRevealTokenElderThing = "chaos-reveal-token-elder-thing",
  ChaosRevealTokenSkull = "chaos-reveal-token-skull",
  ChaosRevealTokenTablet = "chaos-reveal-token-tablet",
  ChaosRevealTokenSymbol = "chaos-reveal-token-symbol",
  ChaosRevealTokenModifier = "chaos-reveal-token-modifier",
  ChaosRevealMore = "chaos-reveal-more",
  ChaosRevealManual = "chaos-reveal-manual",
  ChaosRevealAnotherInstead = "chaos-reveal-another-instead",
  ChaosRevealSealedInstead = "chaos-reveal-sealed-instead",
}

interface TagChaosRevealBase extends TagBase {}

/**
 * Any token with a symbol, in the card's words: "a symbol token", "a token with a symbol", "if a symbol
 * was revealed" (Eldritch Whispers, Read the Signs, Butterfly Effect). [bless], [curse] and [frost] are
 * symbol tokens too, so these work with them, while chaos-reveal-token-bless/-curse are for a card that
 * names one.
 */
/**
 * A token by the sign of its modifier, in the card's words: "a chaos token with a non-negative modifier"
 * (.35 Winchester under the taboo list), which a [bless] token's +2 is; "a chaos token with a negative
 * modifier" (Nautical Prowess), which a [curse] token's -2 is.
 */
export interface TagChaosRevealTokenModifier extends TagChaosRevealBase {
  type: TagTypeChaosReveal.ChaosRevealTokenModifier;
  modifier: "negative" | "non-negative";
}

export interface TagChaosRevealTokenSymbol extends TagChaosRevealBase {
  type: TagTypeChaosReveal.ChaosRevealTokenSymbol;
  /** The one symbol it leaves out ("a non-[elder_sign] chaos token with a symbol", Nkosi Mabati). */
  except?: "elder-sign" | "auto-fail";
  /** A symbol works against you (Mask of Silenus takes 1 horror). */
  penalty?: true;
}

export interface TagChaosRevealTokenAutoFail extends TagChaosRevealBase {
  type: TagTypeChaosReveal.ChaosRevealTokenAutoFail;
}

export interface TagChaosRevealTokenBless extends TagChaosRevealBase {
  type: TagTypeChaosReveal.ChaosRevealTokenBless;
}

export interface TagChaosRevealTokenCultist extends TagChaosRevealBase {
  type: TagTypeChaosReveal.ChaosRevealTokenCultist;
}

export interface TagChaosRevealTokenCurse extends TagChaosRevealBase {
  type: TagTypeChaosReveal.ChaosRevealTokenCurse;
}

export interface TagChaosRevealTokenElderSign extends TagChaosRevealBase {
  type: TagTypeChaosReveal.ChaosRevealTokenElderSign;
}

export interface TagChaosRevealTokenElderThing extends TagChaosRevealBase {
  type: TagTypeChaosReveal.ChaosRevealTokenElderThing;
}

export interface TagChaosRevealTokenSkull extends TagChaosRevealBase {
  type: TagTypeChaosReveal.ChaosRevealTokenSkull;
}

export interface TagChaosRevealTokenTablet extends TagChaosRevealBase {
  type: TagTypeChaosReveal.ChaosRevealTokenTablet;
}

/**
 * Reveal MORE tokens than the skill test asks for (Grotesque Statue, "Eat lead!", Katarina Sojka).
 * Replacing the revealed token with another is chaos-reveal-another-instead.
 */
export interface TagChaosRevealMore extends TagChaosRevealBase {
  type: TagTypeChaosReveal.ChaosRevealMore;
}

/**
 * The card ITSELF asks to reveal tokens, with no skill test revealing them (Voice of Ra, Rod of
 * Carnamagos, Hypnotic Gaze). Jacqueline Fine works on these as well as on a test's.
 */
export interface TagChaosRevealManual extends TagChaosRevealBase {
  type: TagTypeChaosReveal.ChaosRevealManual;
}

export interface TagChaosRevealAnotherInstead extends TagChaosRevealBase {
  type: TagTypeChaosReveal.ChaosRevealAnotherInstead;
}

export interface TagChaosRevealSealedInstead extends TagChaosRevealBase {
  type: TagTypeChaosReveal.ChaosRevealSealedInstead;
}
