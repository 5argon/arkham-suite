import { TagBase } from "../../base.js";

export enum TagTypeChaosEffect {
  ChaosEffectDoNotReveal = "chaos-do-not-reveal",
  ChaosEffectIgnoreEffect = "chaos-ignore-effect",
  ChaosEffectIgnoreModifier = "chaos-ignore-modifier",
  ChaosEffectModifier = "chaos-modifier",
  ChaosEffectResolveChoose = "chaos-resolve-choose",
  ChaosEffectRevealBeforeEffect = "chaos-reveal-before-effect",
  ChaosEffectTreatTokenAs = "chaos-treat-token-as",
  ChaosEffectResolveAdditional = "chaos-resolve-additional",
}

interface TagChaosEffectBase extends TagBase {}

/** Ignoring a token's effect or modifier, in those words (Agatha Crane and Diana Stanley need that). A
 *  token treated as another one or as 0 is chaos-treat-token-as / chaos-modifier. */
interface TagChaosEffectIgnoreBase extends TagChaosEffectBase {}

export interface TagChaosEffectDoNotReveal extends TagChaosEffectBase {
  type: TagTypeChaosEffect.ChaosEffectDoNotReveal;
}

export interface TagChaosEffectIgnoreEffect extends TagChaosEffectIgnoreBase {
  type: TagTypeChaosEffect.ChaosEffectIgnoreEffect;
}

/** "Ignore the modifier" of a revealed token (Dawn Star, Defiance). "Treat its modifier as 0" is
 *  chaos-modifier with treatAs: 0 (Jim Culver, Accursed). */
export interface TagChaosEffectIgnoreModifier extends TagChaosEffectIgnoreBase {
  type: TagTypeChaosEffect.ChaosEffectIgnoreModifier;
}

/**
 * CHANGE a revealed token's modifier to something else: flip its sign (Sure Gamble, "Hit me!") or treat
 * it as a value (`treatAs`: Skeptic's +1, Jim Culver's 0). "Ignore the modifier" is chaos-ignore-modifier.
 */
export interface TagChaosEffectModifier extends TagChaosEffectBase {
  type: TagTypeChaosEffect.ChaosEffectModifier;
  treatAs?: number;
}

/** Several tokens are revealed, you CHOOSE which to resolve and IGNORE the rest (Grotesque Statue, Olive McBride). */
export interface TagChaosEffectResolveChoose extends TagChaosEffectBase {
  type: TagTypeChaosEffect.ChaosEffectResolveChoose;
}

/**
 * Acts in the window just BEFORE chaos tokens are revealed for a test — add tokens (Guided by
 * Faith), name a symbol to ignore (Defiance), or reveal extra (Breath of the Sleeper) or early
 * (Scrying Mirror).
 */
export interface TagChaosEffectRevealBeforeEffect extends TagChaosEffectBase {
  type: TagTypeChaosEffect.ChaosEffectRevealBeforeEffect;
}

/**
 * Treat a revealed token as a DIFFERENT token (`to`): Eucatastrophe and Father Mateo turn it into an
 * [elder_sign], Jim Culver may treat an [elder_sign] as a [skull], Snipe treats symbols as a "0" token.
 */
export interface TagChaosEffectTreatTokenAs extends TagChaosEffectBase {
  type: TagTypeChaosEffect.ChaosEffectTreatTokenAs;
  to: "0" | "bless" | "curse" | "skull" | "elder-sign" | "auto-fail" | "cultist" | "tablet" | "elder-thing";
}

export interface TagChaosEffectResolveAdditional extends TagChaosEffectBase {
  type: TagTypeChaosEffect.ChaosEffectResolveAdditional;
  /** The token whose effect it resolves on top of the others, when it names one (Evanescent Ascension:
   *  your [elder_sign] effect). */
  token?: "bless" | "curse" | "skull" | "elder-sign" | "auto-fail" | "cultist" | "tablet" | "elder-thing";
}
