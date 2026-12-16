import { Ultimatum } from '@5argon/arkham-kohaku';
import * as m from '../paraglide/messages.js';

/**
 * Get the translated name for an ultimatum.
 * Uses Paraglide messages to return the localized ultimatum name.
 */
export function ultimatumName(ultimatum: Ultimatum): string {
  switch (ultimatum) {
    case Ultimatum.Agony:
      return m.ultimatumAgony();
    case Ultimatum.BrokenPromises:
      return m.ultimatumBrokenPromises();
    case Ultimatum.BrokenVeil:
      return m.ultimatumBrokenVeil();
    case Ultimatum.Chaos:
      return m.ultimatumChaos();
    case Ultimatum.Disaster:
      return m.ultimatumDisaster();
    case Ultimatum.Dread:
      return m.ultimatumDread();
    case Ultimatum.Exile:
      return m.ultimatumExile();
    case Ultimatum.Failure:
      return m.ultimatumFailure();
    case Ultimatum.Finality:
      return m.ultimatumFinality();
    case Ultimatum.ForbiddenKnowledge:
      return m.ultimatumForbiddenKnowledge();
    case Ultimatum.Hardship:
      return m.ultimatumHardship();
    case Ultimatum.Highlander:
      return m.ultimatumHighlander();
    case Ultimatum.Induction:
      return m.ultimatumInduction();
    case Ultimatum.Malevolence:
      return m.ultimatumMalevolence();
    case Ultimatum.Orthodoxy:
      return m.ultimatumOrthodoxy();
    case Ultimatum.TheScream:
      return m.ultimatumTheScream();
    case Ultimatum.Spiral:
      return m.ultimatumSpiral();
    case Ultimatum.Survival:
      return m.ultimatumSurvival();
    case Ultimatum.Ultimatums:
      return m.ultimatumUltimatums();
    case Ultimatum.Baggage:
      return m.ultimatumBaggage();
    case Ultimatum.Decay:
      return m.ultimatumDecay();
    case Ultimatum.TheEye:
      return m.ultimatumTheEye();
    case Ultimatum.Loss:
      return m.ultimatumLoss();
    default:
      throw new Error(`Unknown ultimatum: ${ultimatum}`);
  }
}

const ULTIMATUM_TEXT: Record<Ultimatum, () => string> = {
  [Ultimatum.Agony]: m.ultimatumAgonyText,
  [Ultimatum.BrokenPromises]: m.ultimatumBrokenPromisesText,
  [Ultimatum.BrokenVeil]: m.ultimatumBrokenVeilText,
  [Ultimatum.Chaos]: m.ultimatumChaosText,
  [Ultimatum.Disaster]: m.ultimatumDisasterText,
  [Ultimatum.Dread]: m.ultimatumDreadText,
  [Ultimatum.Exile]: m.ultimatumExileText,
  [Ultimatum.Failure]: m.ultimatumFailureText,
  [Ultimatum.Finality]: m.ultimatumFinalityText,
  [Ultimatum.ForbiddenKnowledge]: m.ultimatumForbiddenKnowledgeText,
  [Ultimatum.Hardship]: m.ultimatumHardshipText,
  [Ultimatum.Highlander]: m.ultimatumHighlanderText,
  [Ultimatum.Induction]: m.ultimatumInductionText,
  [Ultimatum.Malevolence]: m.ultimatumMalevolenceText,
  [Ultimatum.Orthodoxy]: m.ultimatumOrthodoxyText,
  [Ultimatum.TheScream]: m.ultimatumTheScreamText,
  [Ultimatum.Spiral]: m.ultimatumSpiralText,
  [Ultimatum.Survival]: m.ultimatumSurvivalText,
  [Ultimatum.Ultimatums]: m.ultimatumUltimatumsText,
  [Ultimatum.Baggage]: m.ultimatumBaggageText,
  [Ultimatum.Decay]: m.ultimatumDecayText,
  [Ultimatum.TheEye]: m.ultimatumTheEyeText,
  [Ultimatum.Loss]: m.ultimatumLossText,
};

/**
 * Get the translated rule text of an ultimatum, as printed on its card, in Arkham markup: `**bold**`,
 * `*italic*`, `[[Trait]]`, icon tokens such as `[action]`, and a line break between paragraphs. A card
 * number follows the icon printed before it: `[campaign:dwl]` for a kohaku `Campaign`'s icon or
 * `[set:fate_of_the_vale]` for a kohaku `EncounterSet`'s, as in "([campaign:dwl] 255)".
 */
export function ultimatumText(ultimatum: Ultimatum): string {
  return ULTIMATUM_TEXT[ultimatum]();
}
