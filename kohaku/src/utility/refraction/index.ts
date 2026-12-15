import {
  Boon,
  boonCampaignModeOnly,
  boonEpicCampaignModeOnly,
  boonForbidden,
} from '../../type/game/boon.js';
import {
  Ultimatum,
  ultimatumCampaignModeOnly,
  ultimatumEpicCampaignModeOnly,
  ultimatumForbidden,
} from '../../type/game/ultimatum.js';
import { Refraction, refractions, RefractionDetails } from '../../type/game/refraction.js';

/**
 * Check if a Boon can only be used in campaign mode.
 */
export function isBoonCampaignModeOnly(boon: Boon): boolean {
  return boonCampaignModeOnly.includes(boon);
}

/**
 * Check if an Ultimatum can only be used in campaign mode.
 */
export function isUltimatumCampaignModeOnly(ultimatum: Ultimatum): boolean {
  return ultimatumCampaignModeOnly.includes(ultimatum);
}

/**
 * Check if a Boon is made for Epic Campaign Mode and only applies there.
 */
export function isBoonEpicCampaignModeOnly(boon: Boon): boolean {
  return boonEpicCampaignModeOnly.includes(boon);
}

/**
 * Check if an Ultimatum is made for Epic Campaign Mode and only applies there.
 */
export function isUltimatumEpicCampaignModeOnly(ultimatum: Ultimatum): boolean {
  return ultimatumEpicCampaignModeOnly.includes(ultimatum);
}

/**
 * Check if a Boon is forbidden: certain to give an imbalanced game.
 */
export function isBoonForbidden(boon: Boon): boolean {
  return boonForbidden.includes(boon);
}

/**
 * Check if an Ultimatum is forbidden: certain to give an imbalanced game.
 */
export function isUltimatumForbidden(ultimatum: Ultimatum): boolean {
  return ultimatumForbidden.includes(ultimatum);
}

/**
 * Get detailed information about a Refraction.
 */
export function getRefractionDetail(refraction: Refraction): RefractionDetails | undefined {
  return refractions.find((r) => r.refraction === refraction);
}
