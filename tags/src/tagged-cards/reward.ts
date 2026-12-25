import type { TaggedCard } from "../type.ts";

const taggedCards: TaggedCard[] = [
  {
    code: "12181",
    name: "Collector",
    text: "Permanent. Reward. Limit 1 per deck. Purchase only at deck creation.\nYou get +5 deck size.\nYour investigator's Deckbuilding Options gains: \"one other [[Relic]] or [[Charm]] asset of any class ([guardian], [seeker], [rogue], [mystic], [survivor]) level 0-3.\"",
    level: 0,
    cardType: "asset",
    tags: [
      { type: "limit-self", per: "deck" },
      { type: "keyword-permanent" },
      { type: "keyword-reward" },
    ],
  },
  {
    code: "13093a",
    name: "Chosen of Zburamoarte",
    text: "Permanent. Reward.\nChosen of Zburamoarte begins the game <i>(Fighting the Hunger)</i> side faceup.\n<b>Forced</b> - When the game begins: Add 5 [blood] tokens to the chaos bag for the duration of the game.\nEach investigator treats each [blood] token revealed during a skill test as \"-1. Reveal another token. After this test resolves, flip the Chosen of Zburamoarte asset, <i>(Compelled to Feed)</i> side faceup, and seal this token on it.\"\nPermanent. Reward.\nYou get +1 [combat], and +1 [agility].\nEach investigator treats each [blood] token revealed during a skill test as \"-1. Reveal another token. After this test resolves, seal this token on the Chosen of Zburamoarte asset.\"\n[fast] Exhaust this card and release 1 [blood] token sealed on it: Deal 1 damage to an enemy at your location and heal 1 damage. If there are no [blood] tokens sealed here, flip this card.",
    level: 0,
    cardType: "asset",
    tags: [
      { type: "timing-game-begins" },
      { type: "stats-mod-boost-constant-combat", value: 1 },
      { type: "stats-mod-boost-constant-agility", value: 1 },
      { type: "cost-free-exhaust-self" },
      { type: "damage-to-enemy-your-location", value: 1 },
      { type: "target-enemy-your-location" },
      { type: "heal-damage-you", value: 1 },
      { type: "timing-skill-st3-reveal-chaos-token", timing: "when" },
      { type: "ability-triggered-free" },
      { type: "ability-forced" },
      { type: "keyword-permanent" },
      { type: "keyword-reward" },
    ],
  },
  {
    code: "73059",
    name: "Aziza Steer",
    text: "Reward.\n[reaction] After you play an event during your turn, exhaust Aziza Steer. If that event was ...\n- ...an [[Insight]] event: Discover 1 clue at your location.\n- ...a [[Tactic]] event: Deal 1 damage to an enemy at your location.\n- ...a [[Trick]] event: Gain 2 resources.",
    level: 3,
    cardType: "asset",
    tags: [
      { type: "timing-play-card", timing: "after", cardType: "event" },
      { type: "timing-during-your-turn" },
      { type: "cost-reaction-exhaust-self" },
      { type: "trait-support-insight", cardType: "event" },
      { type: "clue-discover-your-location", value: 1 },
      { type: "trait-support-tactic", cardType: "event" },
      { type: "damage-to-enemy-your-location", value: 1 },
      { type: "target-enemy-your-location" },
      { type: "trait-support-trick", cardType: "event" },
      { type: "gain-resource-you", value: 2 },
      { type: "ability-triggered-reaction" },
      { type: "keyword-reward" },
    ],
  },
];
export default taggedCards;
