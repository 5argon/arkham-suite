# @5argon/arkham-string

Terms of the game in 11 languages: names of campaigns, products, encounter sets and classes, and the rule texts of ultimatums, boons and refractions. A term without a translation is an empty string.

```ts
import { Product } from '@5argon/arkham-kohaku';
import { m, u } from '@5argon/arkham-string';

u.productName(Product.CoreSet2026);
m.gameDifficultyHard();
```

- `u`: the term for a value of `@5argon/arkham-kohaku`.
- `m`: every term as a function, made by [Paraglide](https://inlang.com/m/gerre34r/library-inlang-paraglideJs).
- `r`: Paraglide's runtime, which has the languages.

## Editing

The names are in two CSV files in `messages`. `AHLCG Divider Translations - Texts.csv` is a copy of the sheet that the community translates for the [3mm Divider](https://arkham-starter.com/divider) project. `Additional.csv` has the terms that project doesn't need. A comma within a term is written as `;`. The key `Campaign Name/The Dunwich Legacy` becomes `campaignNameTheDunwichLegacy`.

The rule texts are only in `messages/<language>.json`. `yarn import` keeps them, and any other term that the CSV files don't have, so delete a term from both.

```
yarn import       # CSV -> JSON, needs Bun
yarn paraglide    # JSON -> src/paraglide
yarn build
```
