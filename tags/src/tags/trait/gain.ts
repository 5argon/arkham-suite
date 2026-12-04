import { TagBase } from "../../base.js";

export enum TagTypeTraitGain {
  TraitGainRelic = "trait-gain-relic",
}

interface TagTraitGainBase extends TagBase {}

/** The card ITSELF gains the Relic trait, by an upgrade (Runic Axe, Hunter's Armor). Another card gaining it is the giver's effect. */
export interface TagTraitGainRelic extends TagTraitGainBase {
  type: TagTypeTraitGain.TraitGainRelic;
}
