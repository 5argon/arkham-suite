import { defineParameters, defineCategory } from "../define.ts";

const costDiscount = defineParameters({
  /** The amount of discount. Use "dynamic" for a variable (X) amount. */
  value: "amount",
});

export const costs = defineCategory({
  cost: {
    "cost-action-exhaust-self": {},
    "cost-action-discard-self": {},
    "cost-action-spend-resource": {
      /**
       * Where the spent resources live: pool (omit, default), the card's own uses ("card"), or pool-or-card
       * ("either").
       */
      "source?": ["card", "either"],
      /**
       * How many resources one use spends: 2 for "Spend 2 resources". With comparison "max" you choose how
       * many, up to it ("up to 3", "1-5": Dalkura), or any number with a dynamic value (Lola Santiago's X).
       * A dynamic value without it is set by the game (Alton O'Connell's X is the shroud).
       */
      value: "amount",
      "comparison?": ["max"],
    },
    "cost-action-spend-charge": {},
    "cost-action-spend-ammo": {},
    "cost-action-spend-supply": {},
    "cost-action-spend-secret": {},
    "cost-action-multiple": {},
    "cost-discount": costDiscount,
    "cost-discount-self": costDiscount,
    "cost-free-exhaust-self": {},
    "cost-free-discard-self": {},
    "cost-free-self-damage": {},
    "cost-free-self-horror": {},
    "cost-free-spend-resource": {
      /**
       * Where the spent resources live: pool (omit, default), the card's own uses ("card"), or pool-or-card
       * ("either" — the Physical Training family).
       */
      "source?": ["card", "either"],
      /**
       * How many resources one use spends: 2 for "Spend 2 resources". With comparison "max" you choose how
       * many, up to it ("up to 3", "1-5": Dalkura), or any number with a dynamic value (Lola Santiago's X).
       * A dynamic value without it is set by the game (Alton O'Connell's X is the shroud).
       */
      value: "amount",
      "comparison?": ["max"],
    },
    "cost-free-spend-clue": {},
    "cost-free-spend-charge": {},
    "cost-free-spend-supply": {},
    "cost-free-spend-secret": {},
    "cost-free-spend-offering": {},
    "cost-free-spend-durability": {},
    "cost-self-damage": {},
    "cost-self-horror": {},
    "cost-discard-card": {
      /**
       * Where the discarded cards come from: "from your hand" (Cornered), "an asset you control"
       * (Sacrifice, Explosive Ward's arcane slots), or "from your hand or play area" (Act of Desperation).
       */
      from: ["hand", "play", "either"],
      /** The discard is up to you, "You may discard" (Uncage the Soul): the card works without it. */
      "optional?": "yes",
      /**
       * It exiles the card instead of discarding it, "Exile a level 0-5 card in your hand" (Burn After
       * Reading): nothing that answers a discard sees it.
       */
      "exile?": "yes",
    },
    "cost-add-doom-self": { value: "number" },
    "cost-pay-for": { "traits?": "texts" },
    "cost-play-exhaust-self": {},
    "cost-play-spend-action": {},
    "cost-play-spend-secret": {},
    "cost-commit-spend-resource": {
      /** How many resources it spends, as on cost-*-spend-resource: "up to 3" is 3 with comparison "max". */
      value: "amount",
      "comparison?": ["max"],
    },
    "cost-effect-exhaust-self": {},
    "cost-effect-discard-self": {},
    "cost-effect-spend-resource": {
      /** As on cost-*-spend-resource: the card's own ("card", evidence on Microscope), or "either". */
      "source?": ["card", "either"],
      /** How many resources it spends at once, as on cost-*-spend-resource: "up to 3" is 3 with comparison "max". */
      value: "amount",
      "comparison?": ["max"],
    },
    "cost-effect-spend-charge": {},
    "cost-effect-spend-secret": {},
    "cost-reaction-exhaust-self": {},
    "cost-reaction-discard-self": {},
    "cost-reaction-self-damage": {},
    "cost-reaction-self-horror": {},
    "cost-reaction-spend-resource": {
      /**
       * Which resources: your POOL when left out (Zoey's Cross, Lucky Dice), the card's own ("card",
       * Gregory Gry), or "either".
       */
      "source?": ["card", "either"],
      /**
       * How many resources one use spends: 2 for "Spend 2 resources". With comparison "max" you choose how
       * many, up to it ("up to 3", "1-5": Dalkura), or any number with a dynamic value (Lola Santiago's X).
       * A dynamic value without it is set by the game (Alton O'Connell's X is the shroud).
       */
      value: "amount",
      "comparison?": ["max"],
    },
    "cost-reaction-spend-clue": {},
    "cost-reaction-spend-charge": {},
    "cost-reaction-spend-ammo": {},
    "cost-reaction-spend-supply": {},
    "cost-reaction-spend-secret": {},
  },
  gain: {
    "gain-resource-you": {
      value: "amount",
      /**
       * Gains back exactly what this card made you spend (High Roller: spend 3, and gain 3 if you succeed).
       * No income, so not Economy; the card wants a pool to spend from and keeps it: Big Money.
       */
      "refund?": "yes",
    },
    "gain-resource-investigator": { value: "amount" },
    "gain-resource-move-investigator": {},
  },
  lose: {
    /**
     * Losing resources from your pool as a penalty, not spending them to pay for something (Earthly
     * Serenity on a success by 0). A loss on a chaos token keeps chaos-downside-resource beside it.
     */
    "lose-resource-you": { value: "amount" },
  },
});
