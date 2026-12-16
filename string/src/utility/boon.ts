import { Boon } from '@5argon/arkham-kohaku';
import * as m from '../paraglide/messages.js';

/**
 * Get the translated name for a boon.
 * Uses Paraglide messages to return the localized boon name.
 */
export function boonName(boon: Boon): string {
  switch (boon) {
    case Boon.Ancients:
      return m.boonAncients();
    case Boon.Athena:
      return m.boonAthena();
    case Boon.Destiny:
      return m.boonDestiny();
    case Boon.Hades:
      return m.boonHades();
    case Boon.Hermes:
      return m.boonHermes();
    case Boon.Morrigan:
      return m.boonMorrgan();
    case Boon.Nodens:
      return m.boonNodens();
    case Boon.Osiris:
      return m.boonOsiris();
    case Boon.Persephone:
      return m.boonPersephone();
    case Boon.Thoth:
      return m.boonThoth();
    case Boon.Wisdom:
      return m.boonWisdom();
    case Boon.Recovery:
      return m.boonRecovery();
    case Boon.Immortals:
      return m.boonImmortals();
    default:
      throw new Error(`Unknown boon: ${boon}`);
  }
}

const BOON_TEXT: Record<Boon, () => string> = {
  [Boon.Ancients]: m.boonAncientsText,
  [Boon.Athena]: m.boonAthenaText,
  [Boon.Destiny]: m.boonDestinyText,
  [Boon.Hades]: m.boonHadesText,
  [Boon.Hermes]: m.boonHermesText,
  [Boon.Morrigan]: m.boonMorrganText,
  [Boon.Nodens]: m.boonNodensText,
  [Boon.Osiris]: m.boonOsirisText,
  [Boon.Persephone]: m.boonPersephoneText,
  [Boon.Thoth]: m.boonThothText,
  [Boon.Wisdom]: m.boonWisdomText,
  [Boon.Recovery]: m.boonRecoveryText,
  [Boon.Immortals]: m.boonImmortalsText,
};

/**
 * Get the translated rule text of a boon, as printed on its card, in Arkham markup: `**bold**`,
 * `*italic*`, `[[Trait]]`, icon tokens such as `[action]`, and a line break between paragraphs. A card
 * number follows the icon printed before it: `[campaign:dwl]` for a kohaku `Campaign`'s icon or
 * `[set:fate_of_the_vale]` for a kohaku `EncounterSet`'s, as in "([campaign:dwl] 255)".
 */
export function boonText(boon: Boon): string {
  return BOON_TEXT[boon]();
}
