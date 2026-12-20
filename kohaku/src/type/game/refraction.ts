import { Campaign } from './campaign.js';
import { EncounterSet } from './encounter-set.js';
import { Scenario } from './scenario.js';

/** The rule texts are in `string`: `refractionText`. */
export enum Refraction {
  UltimatumOfInvisibility = 'ultimatum_of_invisibility',
  UltimatumOfMultiplication = 'ultimatum_of_multiplication',
  UltimatumOfDeath = 'ultimatum_of_death',
  UltimatumOfTheMan = 'ultimatum_of_the_man',
  UltimatumOfTheUnspeakableName = 'ultimatum_of_the_unspeakable_name',
  UltimatumOfVenom = 'ultimatum_of_venom',
  UltimatumOfTheDrowned = 'ultimatum_of_the_drowned',
  UltimatumOfAnnoyance = 'ultimatum_of_annoyance',
  BoonOfTheDreamer = 'boon_of_the_dreamer',
  BoonOfAtonement = 'boon_of_atonement',
  BoonOfTheDance = 'boon_of_the_dance',
  BoonOfBliss = 'boon_of_bliss',
  BoonOfTheMiners = 'boon_of_the_miners',
  UltimatumOfTheBrassCrown = 'ultimatum_of_the_brass_crown',
  UltimatumOfAmbuscade = 'ultimatum_of_ambuscade',
  UltimatumOfSpoilage = 'ultimatum_of_spoilage',
  UltimatumOfTheFaultyCarburetor = 'ultimatum_of_the_faulty_carburetor',
  UltimatumOfTheSleeper = 'ultimatum_of_the_sleeper',
  UltimatumOfScorchedEarth = 'ultimatum_of_scorched_earth',
  UltimatumOfBloodlust = 'ultimatum_of_bloodlust',
  UltimatumOfTheSocialContract = 'ultimatum_of_the_social_contract',
}

export interface RefractionDetails {
  refraction: Refraction;
  refractionType: RefractionType;
  campaign: Campaign;

  /** `undefined` for the whole campaign. */
  scenario?: Scenario;

  /** Set when only a part of `scenario` is meant, such as Part II of The Doom of Arkham. */
  encounterSet?: EncounterSet;
}

export type RefractionType = 'boon' | 'ultimatum';

export const refractions: RefractionDetails[] = [
  {
    refraction: Refraction.UltimatumOfInvisibility,
    refractionType: 'ultimatum',
    campaign: Campaign.TheDunwichLegacy,
    scenario: Scenario.UndimensionedAndUnseen,
  },
  {
    refraction:Refraction.BoonOfAtonement,
    refractionType: 'boon',
    campaign: Campaign.TheScarletKeys,
    scenario: Scenario.ShadesOfSuffering,
  },
  {
    refraction: Refraction.UltimatumOfMultiplication,
    refractionType: 'ultimatum',
    campaign: Campaign.TheDunwichLegacy,
    scenario: Scenario.UndimensionedAndUnseen,
  },
  {
    refraction: Refraction.UltimatumOfDeath,
    refractionType: 'ultimatum',
    campaign: Campaign.ThePathToCarcosa,
    scenario: Scenario.ThePallidMask,
  },
  {
    refraction: Refraction.UltimatumOfVenom,
    refractionType: 'ultimatum',
    campaign: Campaign.TheForgottenAge,
    scenario: undefined,
  },
  {
    refraction: Refraction.UltimatumOfTheDrowned,
    refractionType: 'ultimatum',
    campaign: Campaign.TheInnsmouthConspiracy,
    scenario: Scenario.IntoTheMaelstrom,
  },
  {
    refraction: Refraction.BoonOfTheDreamer,
    refractionType: 'boon',
    campaign: Campaign.TheDreamQuest,
    scenario: Scenario.WhereTheGodsDwell,
  },
  {
    refraction: Refraction.UltimatumOfTheMan,
    refractionType: 'ultimatum',
    campaign: Campaign.ThePathToCarcosa,
    scenario: Scenario.ThePallidMask,
  },
  {
    refraction: Refraction.UltimatumOfTheUnspeakableName,
    refractionType: 'ultimatum',
    campaign: Campaign.ThePathToCarcosa,
    scenario: undefined,
  },
  {
    refraction: Refraction.UltimatumOfAnnoyance,
    refractionType: 'ultimatum',
    campaign: Campaign.EdgeOfTheEarth,
    scenario: undefined,
  },
  {
    refraction: Refraction.BoonOfTheDance,
    refractionType: 'boon',
    campaign: Campaign.TheFeastOfHemlockVale,
    scenario: undefined,
  },
  {
    refraction: Refraction.BoonOfBliss,
    refractionType: 'boon',
    campaign: Campaign.TheFeastOfHemlockVale,
    scenario: Scenario.FateOfTheVale,
  },
  {
    refraction: Refraction.BoonOfTheMiners,
    refractionType: 'boon',
    campaign: Campaign.TheFeastOfHemlockVale,
    scenario: Scenario.FateOfTheVale,
  },
  {
    refraction: Refraction.UltimatumOfTheBrassCrown,
    refractionType: 'ultimatum',
    campaign: Campaign.ThePathToCarcosa,
    scenario: undefined,
  },
  {
    refraction: Refraction.UltimatumOfAmbuscade,
    refractionType: 'ultimatum',
    campaign: Campaign.TheForgottenAge,
    scenario: undefined,
  },
  {
    refraction: Refraction.UltimatumOfSpoilage,
    refractionType: 'ultimatum',
    campaign: Campaign.TheDrownedCity,
    scenario: undefined,
  },
  {
    refraction: Refraction.UltimatumOfTheFaultyCarburetor,
    refractionType: 'ultimatum',
    campaign: Campaign.TheInnsmouthConspiracy,
    scenario: Scenario.HorrorInHighGear,
  },
  {
    refraction: Refraction.UltimatumOfTheSleeper,
    refractionType: 'ultimatum',
    campaign: Campaign.TheDrownedCity,
    scenario: Scenario.TheDoomOfArkham,
    encounterSet: EncounterSet.TheDoomOfArkhamPart2,
  },
  {
    refraction: Refraction.UltimatumOfScorchedEarth,
    refractionType: 'ultimatum',
    campaign: Campaign.BrethrenOfAsh,
    scenario: Scenario.SpreadingFlames,
  },  {
    refraction: Refraction.UltimatumOfBloodlust,
    refractionType: 'ultimatum',
    campaign: Campaign.ChildrenOfBlood,
    scenario: undefined,
  },
  {
    refraction: Refraction.UltimatumOfTheSocialContract,
    refractionType: 'ultimatum',
    campaign: Campaign.ChildrenOfBlood,
    scenario: Scenario.BloodMoney,
  },
];

/**
 * In the order of the Chapter One FAQ: by campaign release, those for the whole campaign first,
 * then by scenario.
 */
export const chapterOneRefractions: Refraction[] = [
  Refraction.UltimatumOfInvisibility,
  Refraction.UltimatumOfMultiplication,
  Refraction.UltimatumOfTheUnspeakableName,
  Refraction.UltimatumOfTheBrassCrown,
  Refraction.UltimatumOfDeath,
  Refraction.UltimatumOfTheMan,
  Refraction.UltimatumOfVenom,
  Refraction.UltimatumOfAmbuscade,
  Refraction.BoonOfTheDreamer,
  Refraction.UltimatumOfTheFaultyCarburetor,
  Refraction.UltimatumOfTheDrowned,
  Refraction.UltimatumOfAnnoyance,
  Refraction.BoonOfAtonement,
  Refraction.BoonOfTheDance,
  Refraction.BoonOfBliss,
  Refraction.BoonOfTheMiners,
  Refraction.UltimatumOfSpoilage,
  Refraction.UltimatumOfTheSleeper,
];

/** In the order of the Chapter Two rules. */
export const chapterTwoRefractions: Refraction[] = [
  Refraction.UltimatumOfScorchedEarth,
  Refraction.UltimatumOfBloodlust,
  Refraction.UltimatumOfTheSocialContract,
];
