import { Campaign, campaignToProductMap } from '../../type/game/campaign.js';
import { Product } from '../../type/game/product.js';

export function productToCampaign(product: Product): Campaign {
  switch (product) {
    case Product.CoreSet:
    case Product.RevisedCoreSet:
      return Campaign.NightOfTheZealot;
    case Product.TheDunwichLegacyCampaignExpansion:
    case Product.TheDunwichLegacyInvestigatorExpansion:
      return Campaign.TheDunwichLegacy;
    case Product.ThePathToCarcosaCampaignExpansion:
    case Product.ThePathToCarcosaInvestigatorExpansion:
      return Campaign.ThePathToCarcosa;
    case Product.TheForgottenAgeCampaignExpansion:
    case Product.TheForgottenAgeInvestigatorExpansion:
      return Campaign.TheForgottenAge;
    case Product.TheCircleUndoneCampaignExpansion:
    case Product.TheCircleUndoneInvestigatorExpansion:
      return Campaign.TheCircleUndone;
    case Product.TheDreamEatersCampaignExpansion:
    case Product.TheDreamEatersInvestigatorExpansion:
      return Campaign.TheDreamQuest; // Or The Web of Dreams.
    case Product.TheInnsmouthConspiracyCampaignExpansion:
    case Product.TheInnsmouthConspiracyInvestigatorExpansion:
      return Campaign.TheInnsmouthConspiracy;
    case Product.EdgeOfTheEarthCampaignExpansion:
    case Product.EdgeOfTheEarthInvestigatorExpansion:
      return Campaign.EdgeOfTheEarth;
    case Product.TheScarletKeysCampaignExpansion:
    case Product.TheScarletKeysInvestigatorExpansion:
      return Campaign.TheScarletKeys;
    case Product.TheFeastOfHemlockValeCampaignExpansion:
    case Product.TheFeastOfHemlockValeInvestigatorExpansion:
      return Campaign.TheFeastOfHemlockVale;
    case Product.TheDrownedCityCampaignExpansion:
    case Product.TheDrownedCityInvestigatorExpansion:
      return Campaign.TheDrownedCity;
    case Product.ReturnToTheNightOfTheZealot:
      return Campaign.ReturnToNightOfTheZealot;
    case Product.ReturnToTheDunwichLegacy:
      return Campaign.ReturnToTheDunwichLegacy;
    case Product.ReturnToThePathToCarcosa:
      return Campaign.ReturnToThePathToCarcosa;
    case Product.ReturnToTheForgottenAge:
      return Campaign.ReturnToTheForgottenAge;
    case Product.ReturnToTheCircleUndone:
      return Campaign.ReturnToTheCircleUndone;
    case Product.CoreSet2026:
      return Campaign.BrethrenOfAsh;
    case Product.ChildrenOfBlood:
      return Campaign.ChildrenOfBlood;
    default:
      throw new Error('Product does not map to a campaign: ' + product);
  }
}

export function campaignToProduct(campaign: Campaign): Product {
  const product = campaignToProductMap[campaign];
  if (!product) {
    throw new Error('Campaign does not map to a product: ' + campaign);
  }
  return product;
}
