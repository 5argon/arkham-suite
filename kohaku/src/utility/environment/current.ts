import {
  Product,
  productChapterTwo,
  productChapterTwoInvestigatorExpansions,
  productDeckbuildingExpansions,
  productEvergreen,
  productReleaseDate,
} from '../../type/game/product.js';

const MOST_RECENT_COUNT = 2;

/**
 * What the Current environment is worked out from. Tests have their own, since the official
 * products don't fill the most recent slots yet.
 */
export interface CurrentEnvironmentCatalog {
  chapterTwo: readonly Product[];
  evergreen: readonly Product[];
  deckbuildingExpansions: readonly Product[];
  investigatorExpansions: readonly Product[];
  releaseDates: Partial<Record<Product, string>>;
}

export const officialCurrentEnvironmentCatalog: CurrentEnvironmentCatalog = {
  chapterTwo: productChapterTwo,
  evergreen: productEvergreen,
  deckbuildingExpansions: productDeckbuildingExpansions,
  investigatorExpansions: productChapterTwoInvestigatorExpansions,
  releaseDates: productReleaseDate,
};

export const currentEnvironmentEvergreenId = 'evergreen';

/** The day Chapter Two was announced. Nothing said about its cards is older. */
export const chapterTwoAnnouncedDate = '2025-10-31';

/** The Current environment from one release to the next. */
export interface CurrentEnvironmentVersion {
  /**
   * Permanent, for URLs and pinned content: the code of the product that began it, or
   * `currentEnvironmentEvergreenId` for the first one. Of products released on the same day, it is
   * the first one in `rotatedIn`. Only released products begin one, so their code is final.
   */
  id: string;
  /** `YYYY-MM-DD`, the release of the most recent product in `products`. */
  date: string;
  /** Evergreen, then the most recent deckbuilding and investigator expansions. */
  products: Product[];
  /** Compared to the previous version. */
  rotatedIn: Product[];
  /** Compared to the previous version. Empty until there are more than two expansions of a kind. */
  rotatedOut: Product[];
}

function toCalendarDay(date: Date | string): string {
  if (typeof date === 'string') {
    return date.slice(0, 10);
  }
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function releaseDateOf(product: Product, catalog: CurrentEnvironmentCatalog): string {
  const releaseDate = catalog.releaseDates[product];
  if (releaseDate === undefined) {
    throw new Error(`No release date for product: ${product}`);
  }
  return releaseDate;
}

export function isChapterTwoProduct(
  product: Product,
  catalog: CurrentEnvironmentCatalog = officialCurrentEnvironmentCatalog,
): boolean {
  return catalog.chapterTwo.includes(product);
}

function releasedChapterTwo(
  products: readonly Product[],
  day: string,
  catalog: CurrentEnvironmentCatalog,
): Product[] {
  return products.filter(
    (product) => isChapterTwoProduct(product, catalog) && releaseDateOf(product, catalog) <= day,
  );
}

/** Products of the same day stay in the order of the catalog. */
function mostRecent(
  products: readonly Product[],
  day: string,
  catalog: CurrentEnvironmentCatalog,
): Product[] {
  return releasedChapterTwo(products, day, catalog)
    .sort((a, b) => releaseDateOf(b, catalog).localeCompare(releaseDateOf(a, catalog)))
    .slice(0, MOST_RECENT_COUNT);
}

/**
 * As the Arkham Grimoire defines it: the Evergreen products, the two most recent deckbuilding
 * expansions, and the two most recent investigator expansions after the core set. Campaign
 * expansions and scenario packs rotate too, but are not in this list. A product not released yet on
 * that date is left out, so it is empty before Core Set 2026.
 *
 * @param date A `Date` is that day on the local calendar. A string starts with `YYYY-MM-DD`.
 */
export function currentEnvironmentProducts(
  date: Date | string,
  catalog: CurrentEnvironmentCatalog = officialCurrentEnvironmentCatalog,
): Product[] {
  const day = toCalendarDay(date);
  return [
    ...releasedChapterTwo(catalog.evergreen, day, catalog),
    ...mostRecent(catalog.deckbuildingExpansions, day, catalog),
    ...mostRecent(catalog.investigatorExpansions, day, catalog),
  ];
}

/**
 * Every version released as of `asOf`, oldest first, so the last one is the Current environment on
 * that day. The first is from when the last Evergreen product released, and there is none before.
 * Expansions released on the same day make one version.
 *
 * @param asOf A `Date` is that day on the local calendar. A string starts with `YYYY-MM-DD`.
 */
export function currentEnvironmentVersions(
  asOf: Date | string,
  catalog: CurrentEnvironmentCatalog = officialCurrentEnvironmentCatalog,
): CurrentEnvironmentVersion[] {
  const day = toCalendarDay(asOf);
  const chapterTwoDates = (products: readonly Product[]) =>
    products
      .filter((product) => isChapterTwoProduct(product, catalog))
      .map((product) => releaseDateOf(product, catalog));
  const firstDate = chapterTwoDates(catalog.evergreen).sort().at(-1);
  if (firstDate === undefined || firstDate > day) {
    return [];
  }
  const expansionDates = chapterTwoDates([
    ...catalog.deckbuildingExpansions,
    ...catalog.investigatorExpansions,
  ]).filter((date) => date > firstDate && date <= day);
  const dates = [...new Set([firstDate, ...expansionDates])].sort();

  let previous: Product[] = [];
  return dates.map((date) => {
    const products = currentEnvironmentProducts(date, catalog);
    const rotatedIn = products.filter((product) => !previous.includes(product));
    const version: CurrentEnvironmentVersion = {
      id: date === firstDate ? currentEnvironmentEvergreenId : rotatedIn[0].replace(/_/g, '-'),
      date,
      products,
      rotatedIn,
      rotatedOut: previous.filter((product) => !products.includes(product)),
    };
    previous = products;
    return version;
  });
}

/**
 * Two slots for deckbuilding expansions, then two for investigator expansions. An empty slot is
 * `null`.
 */
export function rotatingExpansionSlots(
  products: readonly Product[],
  catalog: CurrentEnvironmentCatalog = officialCurrentEnvironmentCatalog,
): (Product | null)[] {
  const slotsOf = (kind: readonly Product[]) => {
    const filled = products.filter((product) => kind.includes(product));
    return Array.from({ length: MOST_RECENT_COUNT }, (_, i) => filled[i] ?? null);
  };
  return [...slotsOf(catalog.deckbuildingExpansions), ...slotsOf(catalog.investigatorExpansions)];
}

/** An Evergreen deck can be built in every version, including the future ones. */
export function isEvergreen(
  products: Iterable<Product>,
  catalog: CurrentEnvironmentCatalog = officialCurrentEnvironmentCatalog,
): boolean {
  return [...products].every((product) => catalog.evergreen.includes(product));
}

/** The versions that have all of the products, such as those a deck can be built in. */
export function currentEnvironmentVersionsWith(
  products: Iterable<Product>,
  asOf: Date | string,
  catalog: CurrentEnvironmentCatalog = officialCurrentEnvironmentCatalog,
): CurrentEnvironmentVersion[] {
  const required = [...products];
  return currentEnvironmentVersions(asOf, catalog).filter((version) =>
    required.every((product) => version.products.includes(product)),
  );
}
