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

interface TagChaosEffectIgnoreBase extends TagChaosEffectBase {
  /**
   * The token's effect or modifier stops counting WITHOUT the text ignoring the token: it is treated as
   * something else (Snipe, Accursed, The Black Cat) or just not resolved (Ancient Covenant). Agatha
   * Crane and Diana Stanley need a token that is ignored.
   */
  replaced?: true;
}

export interface TagChaosEffectDoNotReveal extends TagChaosEffectBase {
  type: TagTypeChaosEffect.ChaosEffectDoNotReveal;
}

export interface TagChaosEffectIgnoreEffect extends TagChaosEffectIgnoreBase {
  type: TagTypeChaosEffect.ChaosEffectIgnoreEffect;
}

/**
 * A revealed token's MODIFIER stops counting — "ignore the modifier" (Dawn Star, Defiance)
 * or, equivalently, "treat its modifier as 0" (Accursed, Jim Culver, Snipe).
 */
export interface TagChaosEffectIgnoreModifier extends TagChaosEffectIgnoreBase {
  type: TagTypeChaosEffect.ChaosEffectIgnoreModifier;
}

/**
 * CHANGE a revealed token's modifier to something else — flip its sign (Sure Gamble,
 * "Hit me!") or set it to a value (`treatAs`: Skeptic's +1). Setting it to 0 is
 * chaos-ignore-modifier instead.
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
 * Treat a revealed token as a DIFFERENT token (`to`) — Eucatastrophe and Father Mateo
 * turn it into an [elder_sign]; Jim Culver may treat an [elder_sign] as a [skull].
 */
export interface TagChaosEffectTreatTokenAs extends TagChaosEffectBase {
  type: TagTypeChaosEffect.ChaosEffectTreatTokenAs;
  to: "bless" | "curse" | "skull" | "elder-sign" | "auto-fail" | "cultist" | "tablet" | "elder-thing";
}

export interface TagChaosEffectResolveAdditional extends TagChaosEffectBase {
  type: TagTypeChaosEffect.ChaosEffectResolveAdditional;
  /** The token whose effect it resolves on top of the others, when it names one (Evanescent Ascension:
   *  your [elder_sign] effect). */
  token?: "bless" | "curse" | "skull" | "elder-sign" | "auto-fail" | "cultist" | "tablet" | "elder-thing";
}
