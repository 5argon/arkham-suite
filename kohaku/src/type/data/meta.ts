import { factionCodeToClass } from '../../utility/strings/util.js';
import { CardClass } from '../game/card-class.js';
import { Product } from '../game/product.js';
import { ahdb } from '../../utility/index.js';
import { SkillType } from '../game/skill.js';
import { CardQuantity, CardQuantityKvp } from './deck.js';
import { Card, CardCode } from './player-card.js';
import { CardResolver } from './resolver.js';

export interface DecodedMeta extends DecodedMetaArkhamBuild {
  customizableMetas?: DecodedCustomizableMeta[];
  factionSelected?: CardClass;
  optionSelected?: string;
  deckSizeSelected?: number;
  faction1?: CardClass;
  faction2?: CardClass;
  alternateFront?: Card;
  alternateBack?: Card;
}

/** {@link ArkhamBuildMeta} decoded. The fields are explained there. */
export interface DecodedMetaArkhamBuild {
  extraDeck?: CardQuantity[];

  /** By the code of the card they are attached to. */
  attachments?: Record<string, Card[]>;

  cardPool?: Product[];

  /** By the code of the card that extends the pool. */
  cardPoolExtension?: Record<string, CardCode[]>;

  fanMadeContent?: any;

  hiddenSlots?: any;

  sealedDeck?: CardQuantity[];

  sealedDeckName?: string;

  transformInto?: Card;

  bannerUrl?: string;

  introMd?: string;

  /** By card code. */
  annotations?: Record<string, string>;
}

export interface Meta extends CustomizableMeta, ArkhamBuildMeta {
  alternate_front?: string;
  alternate_back?: string;

  /** Parallel Back Wendy Adams */
  option_selected?: 'blessed' | 'cursed' | 'both';

  /** Mandy Thompson */
  deck_size_selected?: 30 | 40 | 50;

  /** Investigators with one class choice. */
  faction_selected?: 'guardian' | 'seeker' | 'rogue' | 'mystic' | 'survivor';

  /** Charlie Kane, Parallel Lola Hayes */
  faction_1?: 'guardian' | 'seeker' | 'rogue' | 'mystic' | 'survivor';

  /** Charlie Kane, Parallel Lola Hayes */
  faction_2?: 'guardian' | 'seeker' | 'rogue' | 'mystic' | 'survivor';
}

/** The fields arkham.build adds to the `meta` of a deck. */
export interface ArkhamBuildMeta {
  /**
   * Additional metadata key. ArkhamDB limits the size of `meta`, so for a deck saved there
   * arkham.build keeps {@link ArkhamBuildAdditionalMetadata} in its own database and puts this key
   * in `meta`.
   * https://api.arkham.build/v1/public/additional_metadata/[AMK] gives the fields back.
   */
  amk?: string;

  /** Parallel Jim's spirit deck. */
  extra_deck?: ExtraDeckString;

  /** Cards attached to the card of this code, as with Joe Diamond or Stick to the Plan. */
  [key: `attachments_${string}`]: AttachmentMetaString | undefined;

  /**
   * The packs of a limited card pool, such as a #campaign-playalong: "<pack_code>,<pack_code>". A
   * cycle is "cycle:<cycle_code>". New format pack codes take precedence over the old ones.
   */
  card_pool?: string;

  /**
   * The choices made on the card of this code, which extends the card pool:
   * "card:<code>,card:<code>".
   */
  [key: `card_pool_extension_${string}`]: string | undefined;

  /** Fan-made cards, packs and encounter sets used in the deck. */
  fan_made_content?: any;

  hidden_slots?: ArkhamBuildMetaHiddenSlots;

  /** The cards a sealed deck can pick from, with their quantity: "id:2,id:1,...". */
  sealed_deck?: string;

  sealed_deck_name?: string;

  /**
   * Code of the investigator this one has transformed into, such as 04244 for Body of a Yithian.
   */
  transform_into?: string;

  /** Preferably of aspect ratio 4:1. */
  banner_url?: string;

  /** In the Markdown of `description_md`. */
  intro_md?: string;

  /**
   * A note on the card of this code, in the Markdown of `description_md`. The card may be outside
   * of the deck, such as an upgrade, or one left out on purpose.
   */
  [key: `annotation_${string}`]: string | undefined;
}

export type ArkhamBuildAdditionalMetadata = Pick<
  ArkhamBuildMeta,
  | 'fan_made_content'
  | 'hidden_slots'
  | 'intro_md'
  | 'sealed_deck'
  | 'sealed_deck_name'
  | `annotation_${string}`
>;

/**
 * The parts of a deck with fan-made content that ArkhamDB can't hold, kept here so they can be put
 * back.
 */
export interface ArkhamBuildMetaHiddenSlots {
  investigator_code: string;
  slots: CardQuantityKvp;
  sideSlots: CardQuantityKvp;
  ignoreDeckLimitSlots: CardQuantityKvp;
}

export interface CustomizableMeta {
  /** Hunter's Armor */
  cus_09021?: CustomizableMetaString;
  /** Runic Axe */
  cus_09022?: CustomizableMetaString;
  /** Custom Modifications */
  cus_09023?: CustomizableMetaString;

  /** Alchemical Distillation */
  cus_09040?: CustomizableMetaString;
  /** Empirical Hypothesis */
  cus_09041?: CustomizableMetaString;
  /** The Raven Quill */
  cus_09042?: CustomizableMetaString;

  /** Damning Testimony */
  cus_09059?: CustomizableMetaString;
  /** Friends in Low Places */
  cus_09060?: CustomizableMetaString;
  /** Honed Instinct */
  cus_09061?: CustomizableMetaString;

  /** Living Ink */
  cus_09079?: CustomizableMetaString;
  /** Summoned Servitor */
  cus_09080?: CustomizableMetaString;
  /** Power Word */
  cus_09081?: CustomizableMetaString;

  /** Pocket Multi Tool */
  cus_09099?: CustomizableMetaString;
  /** Makeshift Trap */
  cus_09100?: CustomizableMetaString;
  /** Grizzled */
  cus_09101?: CustomizableMetaString;

  /** Hyperphysical Shotcaster */
  cus_09119?: CustomizableMetaString;
}

/**
 * Comma-separated "index|checked_boxes" or "index|checked_boxes|details". The details are card
 * codes, traits or skills (Living Ink), separated by "^".
 */
type CustomizableMetaString = string;

/** "id1,id2,id2,id3" */
type AttachmentMetaString = string;

/** "id1,id2,id3" */
type ExtraDeckString = string;

export interface DecodedCustomizableMeta {
  forCustomizableCard: CardCode;
  index: number;
  checked: number;
  details?: DecodedCustomizableMetaDetails;
}

export interface DecodedCustomizableMetaDetails {
  recordedCards?: CardCode[];
  recordedTraits?: string[];
  recordedSkills?: SkillType[];
}

export function decodeMeta(metaString: string, cardResolver: CardResolver): DecodedMeta {
  if (metaString === '') {
    return {};
  }
  const json = JSON.parse(metaString) as Meta;
  const dm: DecodedMeta = {
    customizableMetas: [],
  };
  if (json.alternate_front && json.alternate_front !== '') {
    dm.alternateFront = cardResolver.resolve(json.alternate_front);
  }
  if (json.alternate_back && json.alternate_back !== '') {
    dm.alternateBack = cardResolver.resolve(json.alternate_back);
  }
  if (json.faction_selected) {
    dm.factionSelected = factionCodeToClass(json.faction_selected);
  }
  if (json.faction_1) {
    dm.faction1 = factionCodeToClass(json.faction_1);
  }
  if (json.faction_2) {
    dm.faction2 = factionCodeToClass(json.faction_2);
  }
  if (json.option_selected) {
    dm.optionSelected = json.option_selected;
  }
  if (json.deck_size_selected) {
    dm.deckSizeSelected = json.deck_size_selected;
  }
  if (json.extra_deck) {
    dm.extraDeck = json.extra_deck.split(',').map((x) => {
      return {
        card: cardResolver.resolve(x),
        quantity: 1,
      };
    });
  }
  if (json.card_pool) {
    dm.cardPool = json.card_pool.split(',').flatMap<Product>((x) => {
      const isCycle = x.startsWith('cycle:');
      if (isCycle) {
        const cycleCode = x.slice(6);
        return ahdb.cycleCodeToProducts(cycleCode);
      } else {
        // arkham.build may name a pack by UUID, which `codeToProduct` throws on.
        const isUuid = x.length === 36;
        if (isUuid) {
          return [];
        }
        return [ahdb.codeToProduct(x, undefined)];
      }
    });
  }
  if (json.sealed_deck) {
    dm.sealedDeck = json.sealed_deck.split(',').map((x) => {
      const [code, quantity] = x.split(':');
      return {
        card: cardResolver.resolve(code),
        quantity: parseInt(quantity),
      };
    });
  }
  if (json.sealed_deck_name) {
    dm.sealedDeckName = json.sealed_deck_name;
  }
  if (json.transform_into) {
    dm.transformInto = cardResolver.resolve(json.transform_into);
  }
  if (json.banner_url) {
    dm.bannerUrl = json.banner_url;
  }
  if (json.intro_md) {
    dm.introMd = json.intro_md;
  }
  if (json.fan_made_content) {
    dm.fanMadeContent = json.fan_made_content;
  }
  if (json.hidden_slots) {
    dm.hiddenSlots = json.hidden_slots;
  }

  const attachments: Record<string, Card[]> = {};
  Object.entries(json).forEach(([key, value]) => {
    if (key.startsWith('attachments_') && typeof value === 'string') {
      const code = key.slice(12);
      attachments[code] = value.split(',').map((x) => cardResolver.resolve(x));
    }
  });
  if (Object.keys(attachments).length > 0) {
    dm.attachments = attachments;
  }

  const cardPoolExtension: Record<string, CardCode[]> = {};
  Object.entries(json).forEach(([key, value]) => {
    if (key.startsWith('card_pool_extension_') && typeof value === 'string') {
      const code = key.slice(20);
      cardPoolExtension[code] = value.split(',').map((x) => x.replace('card:', ''));
    }
  });
  if (Object.keys(cardPoolExtension).length > 0) {
    dm.cardPoolExtension = cardPoolExtension;
  }

  const annotations: Record<string, string> = {};
  Object.entries(json).forEach(([key, value]) => {
    if (key.startsWith('annotation_') && typeof value === 'string') {
      const code = key.slice(11);
      annotations[code] = value;
    }
  });
  if (Object.keys(annotations).length > 0) {
    dm.annotations = annotations;
  }

  const customizableMetas: DecodedCustomizableMeta[] = [];
  Object.entries(json).forEach(([key, value]) => {
    if (key.startsWith('cus_') && typeof value === 'string') {
      const custCard = key.slice(4);
      const custSep = value.split(',');
      custSep.forEach((x) => {
        const custValue = x.split('|');
        if (custValue.length >= 2) {
          let details: DecodedCustomizableMetaDetails | undefined = undefined;
          if (custValue.length > 2) {
            const detailsString = custValue[2];
            const detailsSep = detailsString.split('^');
            const recordedCards: CardCode[] = [];
            const recordedTraits: string[] = [];
            const recordedSkills: SkillType[] = [];
            detailsSep.forEach((y) => {
              const skillStrings = ['willpower', 'intellect', 'combat', 'agility'];
              switch (y) {
                case 'willpower':
                  recordedSkills.push(SkillType.Willpower);
                  break;
                case 'intellect':
                  recordedSkills.push(SkillType.Intellect);
                  break;
                case 'combat':
                  recordedSkills.push(SkillType.Combat);
                  break;
                case 'agility':
                  recordedSkills.push(SkillType.Agility);
                  break;
                default:
                  // A card code has digits.
                  if (y.match(/\d+/)) {
                    recordedCards.push(y);
                  } else if (skillStrings.includes(y)) {
                    recordedTraits.push(y);
                  }
              }
            });
            details = {};
            details.recordedCards = recordedCards;
            details.recordedTraits = recordedTraits;
            details.recordedSkills = recordedSkills;
          }
          customizableMetas.push({
            forCustomizableCard: custCard,
            index: parseInt(custValue[0]),
            checked: parseInt(custValue[1]),
            details,
          });
        }
      });
    }
  });
  dm.customizableMetas = customizableMetas;
  return dm;
}
