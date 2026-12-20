import { Refraction } from '@5argon/arkham-kohaku';
import * as m from '../paraglide/messages.js';

export function refractionName(refraction: Refraction): string {
  switch (refraction) {
    case Refraction.UltimatumOfInvisibility:
      return m.refractionUltimatumOfInvisibility();
    case Refraction.UltimatumOfMultiplication:
      return m.refractionUltimatumOfMultiplication();
    case Refraction.UltimatumOfDeath:
      return m.refractionUltimatumOfDeath();
    case Refraction.UltimatumOfTheMan:
      return m.refractionUltimatumOfTheMan();
    case Refraction.UltimatumOfTheUnspeakableName:
      return m.refractionUltimatumOfTheUnspeakableName();
    case Refraction.UltimatumOfVenom:
      return m.refractionUltimatumOfVenom();
    case Refraction.UltimatumOfTheDrowned:
      return m.refractionUltimatumOfTheDrowned();
    case Refraction.UltimatumOfAnnoyance:
      return m.refractionUltimatumOfAnnoyance();
    case Refraction.BoonOfTheDreamer:
      return m.refractionBoonOfTheDreamer();
    case Refraction.BoonOfAtonement:
      return m.refractionBoonOfAtonement();
    case Refraction.BoonOfTheDance:
      return m.refractionBoonOfTheDance();
    case Refraction.BoonOfBliss:
      return m.refractionBoonOfBliss();
    case Refraction.BoonOfTheMiners:
      return m.refractionBoonOfTheMiners();
    case Refraction.UltimatumOfTheBrassCrown:
      return m.refractionUltimatumOfTheBrassCrown();
    case Refraction.UltimatumOfAmbuscade:
      return m.refractionUltimatumOfAmbuscade();
    case Refraction.UltimatumOfSpoilage:
      return m.refractionUltimatumOfSpoilage();
    case Refraction.UltimatumOfTheFaultyCarburetor:
      return m.refractionUltimatumOfTheFaultyCarburetor();
    case Refraction.UltimatumOfTheSleeper:
      return m.refractionUltimatumOfTheSleeper();
    case Refraction.UltimatumOfScorchedEarth:
      return m.refractionUltimatumOfScorchedEarth();
    case Refraction.UltimatumOfBloodlust:
      return m.refractionUltimatumOfBloodlust();
    case Refraction.UltimatumOfTheSocialContract:
      return m.refractionUltimatumOfTheSocialContract();
    default:
      throw new Error(`Unknown refraction: ${refraction}`);
  }
}

const REFRACTION_TEXT: Record<Refraction, () => string> = {
  [Refraction.UltimatumOfInvisibility]: m.refractionUltimatumOfInvisibilityText,
  [Refraction.UltimatumOfMultiplication]: m.refractionUltimatumOfMultiplicationText,
  [Refraction.UltimatumOfDeath]: m.refractionUltimatumOfDeathText,
  [Refraction.UltimatumOfTheMan]: m.refractionUltimatumOfTheManText,
  [Refraction.UltimatumOfTheUnspeakableName]: m.refractionUltimatumOfTheUnspeakableNameText,
  [Refraction.UltimatumOfVenom]: m.refractionUltimatumOfVenomText,
  [Refraction.UltimatumOfTheDrowned]: m.refractionUltimatumOfTheDrownedText,
  [Refraction.UltimatumOfAnnoyance]: m.refractionUltimatumOfAnnoyanceText,
  [Refraction.BoonOfTheDreamer]: m.refractionBoonOfTheDreamerText,
  [Refraction.BoonOfAtonement]: m.refractionBoonOfAtonementText,
  [Refraction.BoonOfTheDance]: m.refractionBoonOfTheDanceText,
  [Refraction.BoonOfBliss]: m.refractionBoonOfBlissText,
  [Refraction.BoonOfTheMiners]: m.refractionBoonOfTheMinersText,
  [Refraction.UltimatumOfTheBrassCrown]: m.refractionUltimatumOfTheBrassCrownText,
  [Refraction.UltimatumOfAmbuscade]: m.refractionUltimatumOfAmbuscadeText,
  [Refraction.UltimatumOfSpoilage]: m.refractionUltimatumOfSpoilageText,
  [Refraction.UltimatumOfTheFaultyCarburetor]: m.refractionUltimatumOfTheFaultyCarburetorText,
  [Refraction.UltimatumOfTheSleeper]: m.refractionUltimatumOfTheSleeperText,
  [Refraction.UltimatumOfScorchedEarth]: m.refractionUltimatumOfScorchedEarthText,
  [Refraction.UltimatumOfBloodlust]: m.refractionUltimatumOfBloodlustText,
  [Refraction.UltimatumOfTheSocialContract]: m.refractionUltimatumOfTheSocialContractText,
};

/** In the markup of `boonText`. */
export function refractionText(refraction: Refraction): string {
  return REFRACTION_TEXT[refraction]();
}
