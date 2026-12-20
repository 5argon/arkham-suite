# @5argon/arkham-tsk-solver

Simulates a campaign plan for The Scarlet Keys. The player picks where to go, what to play and what to
choose. This package works out the state after every step, the travel time, the steps that break a rule,
and how the finale goes. It never picks a route itself.

It is a spoiler for the whole campaign.

```ts
import { simulatePlan } from '@5argon/arkham-tsk-solver';

const { steps, finale } = simulatePlan({ steps: [{ location: 'london', fileCode: '5-A' }] });
```

## Data

`src/data/new/logic.json` has the rules: the files and their decisions, what each option does, the map,
the time track and the finale votes. `en.json` has the words for the same ids. The shapes are in
`src/types.ts`. What they don't say:

- A `bearer` of `investigator` is whichever investigator holds the Key, not a character.
- Positions are fractions of the map image, `starter/static/image/tsk/scarlet_keys_map.webp`.
- `wrapEdges` cross the Pacific: drawn as two halves, from each node to its seam at the map's edge.
- `routing.edgeOverrides` is keyed by the two locations, sorted and joined with `|`.

## Choices where the campaign guide is open

- What happens at the table (`random`, defeats, who won) is taken as not having happened, unless the plan
  says so in `assertions`.
- Crossing ζ while holding a Key only warns that one is stolen. Which one is random.

## Development

```
npm run paraglide
npm run build
npm test
```
