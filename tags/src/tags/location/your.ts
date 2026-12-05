import { TagBase } from "../../base.js";

export enum TagTypeLocationYour {
  LocationYourEnemy = "location-your-enemy",
  LocationYourInvestigator = "location-your-investigator",
  LocationYourAlly = "location-your-ally",
}

interface TagLocationYourBase extends TagBase {}

export interface TagLocationYourEnemy extends TagLocationYourBase {
  type: TagTypeLocationYour.LocationYourEnemy;
}

/**
 * Often a multiplayer support card.
 */
export interface TagLocationYourInvestigator extends TagLocationYourBase {
  type: TagTypeLocationYour.LocationYourInvestigator;
  /** The investigator can be at any location ("an investigator at any location", Ward of Protection (2));
   *  yours is one of them, so it still carries the tag. */
  anyLocation?: true;
}

/**
 * "LocationYour" is "Your Location" inversed. It doesn't mean "your ally".
 * It means any ally at your location.
 */
export interface TagLocationYourAlly extends TagLocationYourBase {
  type: TagTypeLocationYour.LocationYourAlly;
}

