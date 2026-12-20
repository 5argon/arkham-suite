# @5argon/arkham-kohaku

TypeScript types and utilities of the game, with the data formats of ArkhamDB, arkham.build and ArkhamCards. Every other package builds on this one.

```ts
import { Campaign, CardResolver, card } from '@5argon/arkham-kohaku';

const resolver = new CardResolver(ahdbCards);
card.getCommitPower(resolver.resolve('01025'));
```

- `src/type/game`: terms of the game, such as `Product`, `Campaign`, `Scenario` and `EncounterSet`. Most are enums with ArkhamDB's code as the value.
- `src/type/data`: cards, decks and taboo lists. `AhdbCard` and `AhdbDeck` are as ArkhamDB writes them, `Card` and `Deck` are what the other packages use.
- `src/utility`: functions, exported by topic (`card`, `deck`, `service`...).

## A new product

Add it to `Product` and build: the compiler asks for its release date and color. It doesn't ask for these:

- The lists in `product.ts` the product belongs to. One missing from `productOrdering` sorts before everything else.
- `codeToProduct` and `cycleCodeToProducts` in `src/utility/convert/ahdb.ts`, and `encounterSetToEncounterSet` for new encounter sets. They throw on a code they don't know.
- `productEncounterSetsMap` in `encounter-set.ts`, and `productToCampaign` in `src/utility/convert/index.ts` for a campaign.

When a product begins a new version of the Current environment, `yarn test` fails from its release date until that version is added to `frozenPoints` in `tests/current-environment.test.ts`.

## Commands

```
yarn build
yarn test
```

The other packages read `dist`, so build after every change.
