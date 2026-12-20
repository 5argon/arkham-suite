# @5argon/arkham-campaign-data

The log entries, achievements, scenarios and Standalone Mode Instructions of every official campaign
and side story, as JSON with a typed API.

```ts
import { getCampaignLog, achievementsForScenario } from '@5argon/arkham-campaign-data';
import { Campaign, Scenario } from '@5argon/arkham-kohaku';

const log = getCampaignLog(Campaign.ThePathToCarcosa);
achievementsForScenario(log!, Scenario.EchoesOfThePast);
```

## Editing

Edit `data/` by hand, then:

```
node tools/validate.mjs --all
node tools/generate.mjs        # data/ -> src/generated.ts, never edited by hand
yarn build
```

Each campaign has `<code>-db.json` (logic) and `<code>-en.json` (English words). What each field means
is in `src/types.ts`. A log entry is keyed `"<section>.<id>"` in both files, everything else by its `id`.

`validate.mjs` finds broken keys, but not these:

- **Shared achievements**: a Return-to achievement its base campaign can earn too is written in both
  files. The Return-to one has `"shared": true`, the base one `"from": "<return-to code>"` and the base
  scenario's id.
- **Standalone Mode Instructions**: the words are as printed in FFG's campaign guides. The Return-to
  boxes print none, so their scenarios carry a copy of the base scenario's. Edit the base, then copy.
- **Errata**: when FFG corrects an achievement, its `text` is the corrected one.
