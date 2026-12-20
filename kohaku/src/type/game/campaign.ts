import { Product } from './product.js';

/** The Dream-Eaters is two campaigns: The Dream-Quest and The Web of Dreams. */
export enum Campaign {
  NightOfTheZealot = 'notz',
  TheDunwichLegacy = 'dwl',
  ThePathToCarcosa = 'ptc',
  TheForgottenAge = 'tfa',
  TheCircleUndone = 'tcu',
  TheDreamQuest = 'tdea',
  TheWebOfDreams = 'tdeb',
  TheInnsmouthConspiracy = 'tic',
  EdgeOfTheEarth = 'eote',
  TheScarletKeys = 'tsk',
  TheFeastOfHemlockVale = 'fhv',
  TheDrownedCity = 'tdc',

  ReturnToNightOfTheZealot = 'rtnotz',
  ReturnToTheDunwichLegacy = 'rtdwl',
  ReturnToThePathToCarcosa = 'rtptc',
  ReturnToTheForgottenAge = 'rttfa',
  ReturnToTheCircleUndone = 'rttcu',

  BrethrenOfAsh = 'boa',
  ChildrenOfBlood = 'cob',
}

export const chapterOneCampaigns: Campaign[] = [
  Campaign.NightOfTheZealot,
  Campaign.TheDunwichLegacy,
  Campaign.ThePathToCarcosa,
  Campaign.TheForgottenAge,
  Campaign.TheCircleUndone,
  Campaign.TheDreamQuest,
  Campaign.TheWebOfDreams,
  Campaign.TheInnsmouthConspiracy,
  Campaign.EdgeOfTheEarth,
  Campaign.TheScarletKeys,
  Campaign.TheFeastOfHemlockVale,
  Campaign.TheDrownedCity,
];

export const chapterOneReturnToCampaigns: Campaign[] = [
  Campaign.ReturnToNightOfTheZealot,
  Campaign.ReturnToTheDunwichLegacy,
  Campaign.ReturnToThePathToCarcosa,
  Campaign.ReturnToTheForgottenAge,
  Campaign.ReturnToTheCircleUndone,
];

export const returnToCampaignOriginal: Partial<Record<Campaign, Campaign>> = {
  [Campaign.ReturnToNightOfTheZealot]: Campaign.NightOfTheZealot,
  [Campaign.ReturnToTheDunwichLegacy]: Campaign.TheDunwichLegacy,
  [Campaign.ReturnToThePathToCarcosa]: Campaign.ThePathToCarcosa,
  [Campaign.ReturnToTheForgottenAge]: Campaign.TheForgottenAge,
  [Campaign.ReturnToTheCircleUndone]: Campaign.TheCircleUndone,
};

export const chapterTwoSmallCampaigns: Campaign[] = [
  Campaign.BrethrenOfAsh,
  Campaign.ChildrenOfBlood,
];

/** The values are the scenario ids of `side` in campaign-data. */
export enum StandaloneScenario {
  CurseOfTheRougarou = 'curse_of_the_rougarou',
  CarnevaleOfHorrors = 'carnevale_of_horrors',
  TheLabyrinthsOfLunacy = 'the_labyrinths_of_lunacy',
  GuardiansEternalSlumber = 'the_eternal_slumber',
  GuardiansNightsUsurper = 'the_nights_usurper',
  MurderAtTheExcelsiorHotel = 'murder_at_the_excelsior_hotel',
  TheBlobThatAteEverything = 'blob_that_ate_everything',
  TheBlobThatAteEverythingElse = 'blob_that_ate_everything_else',
  WarOfTheOuterGods = 'war_of_the_outer_gods',
  MachinationsThroughTime = 'machinations_through_time',
  // One scenario in two parts.
  FortuneAndFolly = 'fortune_and_folly_part_1',
  TheMidwinterGala = 'the_midwinter_gala',
  FilmFatale = 'film_fatale',
  TracesToNowhere = 'traces_to_nowhere',

  // Challenge scenarios, each a remix of another scenario. Chapter 1's came with the Parallel
  // Investigators (Enthralling Encore as a promotional release), Chapter 2's as print-and-play.
  ReadOrDie = 'read_or_die',
  AllOrNothing = 'all_or_nothing',
  BadBlood = 'bad_blood',
  ByTheBook = 'by_the_book',
  RedTideRising = 'red_tide_rising',
  LaidToRest = 'laid_to_rest',
  RelicsOfThePast = 'relics_of_the_past',
  EnthrallingEncore = 'enthralling_encore',
  WhereTheresSmokeTheresFire = 'where_theres_smoke_theres_fire',
}

/** In the order of the book. */
export const productToStandaloneScenarios: Partial<Record<Product, StandaloneScenario[]>> = {
  [Product.CurseOfTheRougarou]: [StandaloneScenario.CurseOfTheRougarou],
  [Product.CarnevaleOfHorrors]: [StandaloneScenario.CarnevaleOfHorrors],
  [Product.TheLabyrinthsOfLunacy]: [StandaloneScenario.TheLabyrinthsOfLunacy],
  [Product.GuardiansOfTheAbyss]: [
    StandaloneScenario.GuardiansEternalSlumber,
    StandaloneScenario.GuardiansNightsUsurper,
  ],
  [Product.MurderAtTheExcelsiorHotel]: [StandaloneScenario.MurderAtTheExcelsiorHotel],
  [Product.TheBlobThatAteEverything]: [StandaloneScenario.TheBlobThatAteEverything],
  [Product.TheBlobThatAteEverythingElse]: [StandaloneScenario.TheBlobThatAteEverythingElse],
  [Product.WarOfTheOuterGods]: [StandaloneScenario.WarOfTheOuterGods],
  [Product.MachinationsThroughTime]: [StandaloneScenario.MachinationsThroughTime],
  [Product.FortuneAndFolly]: [StandaloneScenario.FortuneAndFolly],
  [Product.TheMidwinterGala]: [StandaloneScenario.TheMidwinterGala],
  [Product.FilmFatale]: [StandaloneScenario.FilmFatale],
  [Product.TracesToNowhere]: [StandaloneScenario.TracesToNowhere],
};

export function productStandaloneScenarios(product: Product): StandaloneScenario[] {
  return productToStandaloneScenarios[product] ?? [];
}

export const campaignToProductMap: Record<Campaign, Product> = {
  [Campaign.NightOfTheZealot]: Product.RevisedCoreSet,
  [Campaign.TheDunwichLegacy]: Product.TheDunwichLegacyCampaignExpansion,
  [Campaign.ThePathToCarcosa]: Product.ThePathToCarcosaCampaignExpansion,
  [Campaign.TheForgottenAge]: Product.TheForgottenAgeCampaignExpansion,
  [Campaign.TheCircleUndone]: Product.TheCircleUndoneCampaignExpansion,
  [Campaign.TheDreamQuest]: Product.TheDreamEatersCampaignExpansion,
  [Campaign.TheWebOfDreams]: Product.TheDreamEatersCampaignExpansion,
  [Campaign.TheInnsmouthConspiracy]: Product.TheInnsmouthConspiracyCampaignExpansion,
  [Campaign.EdgeOfTheEarth]: Product.EdgeOfTheEarthCampaignExpansion,
  [Campaign.TheScarletKeys]: Product.TheScarletKeysCampaignExpansion,
  [Campaign.TheFeastOfHemlockVale]: Product.TheFeastOfHemlockValeCampaignExpansion,
  [Campaign.TheDrownedCity]: Product.TheDrownedCityCampaignExpansion,
  [Campaign.ReturnToNightOfTheZealot]: Product.ReturnToTheNightOfTheZealot,
  [Campaign.ReturnToTheDunwichLegacy]: Product.ReturnToTheDunwichLegacy,
  [Campaign.ReturnToThePathToCarcosa]: Product.ReturnToThePathToCarcosa,
  [Campaign.ReturnToTheForgottenAge]: Product.ReturnToTheForgottenAge,
  [Campaign.ReturnToTheCircleUndone]: Product.ReturnToTheCircleUndone,
  [Campaign.BrethrenOfAsh]: Product.CoreSet2026,
  [Campaign.ChildrenOfBlood]: Product.ChildrenOfBlood,
};
