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

export function isBoonCampaignModeOnly(boon: Boon): boolean {
  return boonCampaignModeOnly.includes(boon);
}

export function isUltimatumCampaignModeOnly(ultimatum: Ultimatum): boolean {
  return ultimatumCampaignModeOnly.includes(ultimatum);
}

export function isBoonEpicCampaignModeOnly(boon: Boon): boolean {
  return boonEpicCampaignModeOnly.includes(boon);
}

export function isUltimatumEpicCampaignModeOnly(ultimatum: Ultimatum): boolean {
  return ultimatumEpicCampaignModeOnly.includes(ultimatum);
}

export function isBoonForbidden(boon: Boon): boolean {
  return boonForbidden.includes(boon);
}

export function isUltimatumForbidden(ultimatum: Ultimatum): boolean {
  return ultimatumForbidden.includes(ultimatum);
}
