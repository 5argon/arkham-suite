import { TagBase } from "../../base.js";

export enum TagTypeUsesSupport {
  UsesSupportAmmo = "uses-support-ammo",
  UsesSupportCharge = "uses-support-charge",
  UsesSupportSupply = "uses-support-supply",
  UsesSupportSecret = "uses-support-secret",
  UsesSupportEvidence = "uses-support-evidence",
}

interface TagUsesSupportBase extends TagBase {
  /**
   * How this card fuels OTHER assets' uses: "place" new tokens on them (Extra Ammunition),
   * "move" tokens onto them from elsewhere (Eldritch Sophist), or "pool" — the tokens stay on
   * THIS card and may be spent as if they were on your other assets (Typewriter, Cleaning Kit,
   * Lost Arcana).
   */
  supportType: "place" | "move" | "pool"
  /** One of a choice, beside another that needs no asset: "Gain 4 resources or place 4 supply tokens
   *  among assets…" (Emergency Cache). */
  choice?: true;
  /**
   * True when the placement is gated on a trigger/condition (Luke Robinson's
   * elder sign) rather than a plain play/action effect (Extra Ammunition) —
   * mirrors the `conditional` flag on uses-self-place (Empty Vessel).
   */
  conditional?: boolean
  /**
   * It REPLENISHES the uses, or places them "until it has ... equal to its uses (X) value" (Swift
   * Reload): by the rules never above the asset's uses value, so nothing on an asset whose value is 0
   * (Old Shotgun, outside an event).
   */
  replenish?: true
  /** "Double the number of" tokens on the asset (Contraband): nothing on an asset with none. */
  double?: true
}

export interface TagUsesSupportAmmo extends TagUsesSupportBase {
  type: TagTypeUsesSupport.UsesSupportAmmo;
}

export interface TagUsesSupportCharge extends TagUsesSupportBase {
  type: TagTypeUsesSupport.UsesSupportCharge;
}

export interface TagUsesSupportSupply extends TagUsesSupportBase {
  type: TagTypeUsesSupport.UsesSupportSupply;
}

export interface TagUsesSupportSecret extends TagUsesSupportBase {
  type: TagTypeUsesSupport.UsesSupportSecret;
}

export interface TagUsesSupportEvidence extends TagUsesSupportBase {
  type: TagTypeUsesSupport.UsesSupportEvidence;
}
