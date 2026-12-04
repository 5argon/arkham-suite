import { TagBase } from "../../base.js";

export enum TagTypeCampaign {
  DeckSwapBetweenGames = "campaign-deck-swap-between-games",
  CampaignExperience = "campaign-experience",
  CampaignUpgradeDiscount = "campaign-upgrade-discount",
  CampaignPurchaseDiscount = "campaign-purchase-discount",
  CampaignUpgradeSheet = "campaign-upgrade-sheet",
}

interface TagCampaignBase extends TagBase {}

/** Swap cards of your deck for others between scenarios (Adaptable). */
export interface TagDeckSwapBetweenGames extends TagCampaignBase {
  type: TagTypeCampaign.DeckSwapBetweenGames;
}

/**
 * Earns or gains EXPERIENCE — at deck creation (In the Thick of It, Ascetic) or as scenarios end
 * (Charon's Obol, The Great Work, "Let God sort them out..."). Victory points a card banks by adding
 * itself to the victory display are victory-display-self.
 */
export interface TagCampaignExperience extends TagCampaignBase {
  type: TagTypeCampaign.CampaignExperience;
}

/** UPGRADING cards costs less experience (Arcane Research, Down the Rabbit Hole, Shrewd Analysis). */
export interface TagCampaignUpgradeDiscount extends TagCampaignBase {
  type: TagTypeCampaign.CampaignUpgradeDiscount;
}

/** PURCHASING cards costs less experience, new ones (Pelt Shipment) or exiled ones again (Déjà Vu). */
export interface TagCampaignPurchaseDiscount extends TagCampaignBase {
  type: TagTypeCampaign.CampaignPurchaseDiscount;
}

/** Marks a checkbox on an UPGRADE SHEET without spending experience (Refine, The Raven Quill). */
export interface TagCampaignUpgradeSheet extends TagCampaignBase {
  type: TagTypeCampaign.CampaignUpgradeSheet;
}
