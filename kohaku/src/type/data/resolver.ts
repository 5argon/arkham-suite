import { applyTabooToCard } from '../../utility/card/taboo.js';
import { AhdbCard } from './ahdb-card.js';
import { ahdbCardToCard, CardCode, Card } from './player-card.js';
import { Taboo } from './taboo.js';

/**
 * Finds a card of the whole game by its code, with its links to other cards filled in. Given a
 * taboo list, the cards it finds have its changes.
 */
export class CardResolver {
  private cards: Map<string, Card>;
  private taboo: Taboo | null;

  constructor(cards: AhdbCard[], taboo?: Taboo | null);
  constructor(cards: Card[], taboo?: Taboo | null);
  constructor(cards: AhdbCard[] | Card[], taboo?: Taboo | null) {
    this.taboo = taboo ?? null;

    if (this.isAhdbCardArray(cards)) {
      this.cards = new Map<string, Card>(cards.map((x) => [x.code, ahdbCardToCard(x)]));

      const resolveCode = (code: CardCode): Card | undefined => this.cards.get(code);

      const nameToCardsMap = new Map<string, Card[]>();
      for (const card of this.cards.values()) {
        const named = nameToCardsMap.get(card.name);
        if (named) named.push(card);
        else nameToCardsMap.set(card.name, [card]);
      }
      // A reprint shares the name, so the bonded card's own product wins, then the first printing.
      const resolveBondedName = (name: string, from: Card): Card | undefined => {
        const named = nameToCardsMap.get(name);
        return named?.find((c) => c.product === from.product) ?? named?.[0];
      };

      const bondedToMap = new Map<string, string[]>();
      const duplicatesMap = new Map<string, string[]>();
      const alternatesMap = new Map<string, string[]>();

      for (const card of this.cards.values()) {
        if (card.bondedToCardName) {
          const parentName = card.bondedToCardName;
          if (!bondedToMap.has(parentName)) {
            bondedToMap.set(parentName, []);
          }
          bondedToMap.get(parentName)!.push(card.code);
        }

        if (card.duplicateOf) {
          const originalCode = card.duplicateOf;
          if (!duplicatesMap.has(originalCode)) {
            duplicatesMap.set(originalCode, []);
          }
          duplicatesMap.get(originalCode)!.push(card.code);
        }

        if (card.alternateOfCardCode) {
          const originalCode = card.alternateOfCardCode;
          if (!alternatesMap.has(originalCode)) {
            alternatesMap.set(originalCode, []);
          }
          alternatesMap.get(originalCode)!.push(card.code);
        }
      }

      for (const card of this.cards.values()) {
        if (card.bondedToCardName) {
          card.bondedTo = resolveBondedName(card.bondedToCardName, card);
        }

        if (bondedToMap.has(card.name)) {
          const codes = bondedToMap.get(card.name)!;
          card.bondedCardsCardCodes = codes;
          card.bondedCards = codes.map(resolveCode).filter((c): c is Card => c !== undefined);
        }

        if (card.alternateOfCardCode) {
          card.alternateOf = resolveCode(card.alternateOfCardCode);
        }

        if (alternatesMap.has(card.code)) {
          const codes = alternatesMap.get(card.code)!;
          card.alternatesCardCodes = codes;
          card.alternates = codes.map(resolveCode).filter((c): c is Card => c !== undefined);
        }

        if (duplicatesMap.has(card.code)) {
          card.duplicates = duplicatesMap.get(card.code)!;
        }

        if (card.deckRequirements) {
          const codes = card.deckRequirements.cardCodes;
          card.deckRequirements.card = codes.map(resolveCode).filter((c): c is Card => c !== undefined);
        }

        if (card.sideDeckRequirements) {
          const codes = card.sideDeckRequirements.cardCodes;
          card.sideDeckRequirements.card = codes.map(resolveCode).filter((c): c is Card => c !== undefined);
        }

        if (card.restrictions) {
          const codes = card.restrictions.investigatorCardCodes;
          card.restrictions.investigator = codes.map(resolveCode).filter((c): c is Card => c !== undefined);
        }
      }
    } else {
      this.cards = new Map<string, Card>(cards.map((x) => [x.code, x]));
    }
  }

  private isAhdbCardArray(cards: AhdbCard[] | Card[]): cards is AhdbCard[] {
    return cards.length > 0 && 'pack_code' in cards[0];
  }

  /** Throws when there is no such card. */
  public resolve(code: CardCode): Card {
    const card = this.cards.get(code);
    if (!card) {
      throw new Error(`Card not found: ${code}`);
    }
    const result = applyTabooToCard(card, this.taboo);
    return result.card;
  }

  /** Without the changes of the taboo list. */
  public allResolvedCards(): Card[] {
    return Array.from(this.cards.values());
  }

  public getTaboo(): Taboo | null {
    return this.taboo;
  }
}

const defaultLanguage = 'en';

export interface LocalizedCardFields {
  name: string;
  subname?: string;
  text?: string;
  traits?: string[];
}

/** Puts the translated fields on a card. */
export class LocalizationResolver {
  /** By card code, then by language code. */
  private localization: Map<string, Map<string, LocalizedCardFields>>;
  constructor(localization: Map<string, Map<string, LocalizedCardFields>>) {
    this.localization = localization;
  }

  public getLocalizedCard(card: Card, languageCode: string | undefined): Card {
    const localizedFields = this.localization.get(card.code);
    if (!localizedFields) {
      return card;
    }
    const localized = localizedFields.get(languageCode ?? defaultLanguage);
    if (!localized) {
      return card;
    }
    return {
      ...card,
      name: localized.name,
      subname: localized.subname,
      text: localized.text,
      traitsDisplay: localized.traits,
    };
  }
}
