import { defineCompounds, type CompoundMember } from "../define.ts";
import { baseTagsStarting, type BaseTagType } from "../tags/index.ts";
import { onAResult } from "./on-a-test.ts";

type Member = BaseTagType | CompoundMember;
/** Paid for by no action: a Fast card, a free, reaction or forced ability, or the window one answers (Roland Banks). */
const paidByNoAction: BaseTagType[] = [
  "keyword-fast",
  "ability-free",
  "ability-reaction",
  "ability-forced",
  ...baseTagsStarting("timing-after-"),
  ...baseTagsStarting("timing-when-"),
];
/** On top of a test's result, or paid for by no action. */
const extraOrFree = [...onAResult, ...paidByNoAction];
const twoOrMore = { from: 2 };

/** More out of a fight than 1 damage to 1 enemy, a weapon's own extra damage (Machete) too. */
const moreThanAFight: Member[] = [
  "damage-plus",
  "damage-instead-range",
  "action-additional-attack",
  "damage-to-each-enemy",
  "damage-spread",
  // beside a test's result, or with no action ("Shove off!", Roland Banks)
  { type: "damage-to-enemy-your-location", unless: { ownFight: true }, onlyWith: extraOrFree },
  { type: "damage-to-enemy-connecting-location", unless: { ownFight: true }, onlyWith: extraOrFree },
  { type: "damage-to-evaded-enemy", unless: { ownFight: true }, onlyWith: extraOrFree },
  { type: "damage-to-attacking-enemy", unless: { ownFight: true }, onlyWith: extraOrFree },
  { type: "damage-to-engaged-enemy", unless: { ownFight: true }, onlyWith: extraOrFree },
  // 2 or more at once (Sneak Attack), or as many as something counts
  { type: "damage-to-enemy-your-location", where: { value: twoOrMore } },
  { type: "damage-to-enemy-your-location", where: { value: "dynamic" } },
  { type: "damage-to-enemy-connecting-location", where: { value: twoOrMore } },
  { type: "damage-to-evaded-enemy", where: { value: twoOrMore } },
  { type: "damage-to-attacking-enemy", where: { value: "dynamic" } },
  { type: "damage-to-engaged-enemy", where: { value: twoOrMore } },
  { type: "damage-to-engaged-enemy", where: { value: "dynamic" } },
];
/** More out of an investigation than 1 clue. */
const moreThanAnInvestigation: Member[] = [
  "clue-discover-additional-this-location",
  "clue-discover-additional-connecting-location",
  "clue-discover-additional-any-location",
  // beside a test's result (Interrogate)
  { type: "clue-discover-your-location", unless: { noTest: true }, onlyWith: onAResult },
  { type: "clue-discover-connecting-location", unless: { noTest: true }, onlyWith: onAResult },
  { type: "clue-discover-any-location", unless: { noTest: true }, onlyWith: onAResult },
  // with no action (Working a Hunch)
  { type: "clue-discover-your-location", onlyWith: paidByNoAction },
  { type: "clue-discover-connecting-location", onlyWith: paidByNoAction },
  { type: "clue-discover-any-location", onlyWith: paidByNoAction },
  // 2 or more at once (Scene of the Crime), or as many as something counts
  { type: "clue-discover-your-location", where: { value: twoOrMore } },
  { type: "clue-discover-your-location", where: { value: "dynamic" } },
  { type: "clue-discover-connecting-location", where: { value: twoOrMore } },
  { type: "clue-discover-any-location", where: { value: twoOrMore } },
];
/** More out of an evasion than 1 enemy: several at once, or an evade beside a test's result or with no action. */
const moreThanAnEvasion: Member[] = [
  "enemy-evade-multiple",
  { type: "enemy-engage-disengage", where: { fromAll: true } },
  { type: "auto-evade", onlyWith: extraOrFree },
];
/** More out of a move than 1 connecting location: farther, several, alongside more, or with no action (Loner). */
const moreThanAMove: Member[] = [
  "remote-move",
  { type: "location-move-investigator-self", onlyWith: extraOrFree },
  { type: "location-move-investigator-any", onlyWith: extraOrFree },
  { type: "location-move-investigator-performer", onlyWith: extraOrFree },
  { type: "location-move-investigator-self", where: { times: twoOrMore } },
  { type: "location-move-investigator-self", where: { times: "dynamic" } },
  { type: "location-move-investigator-any", where: { times: twoOrMore } },
  { type: "location-move-investigator-self", where: { alongside: true } },
  { type: "location-move-investigator-any", where: { alongside: true } },
  { type: "location-move-investigator-performer", where: { alongside: true } },
];

export const actions = defineCompounds({
  /**
   * On arkham.life: Wilson Richards, who gets +1 skill value on a Tool's test, and Amina Zidane, whose
   * Word of Weal helps a test on an asset with doom.
   */
  "c-test-action": {
    tags: [
      "action-bold-fight",
      "action-bold-investigate",
      "action-bold-evade",
    ],
  },
  /** On arkham.life: "Skids" O'Toole, André Patel and Kymani Jones, who use extra actions. */
  "c-extra-actions": {
    tags: [
      "action-additional",
      // actions outside the order of the turn (Quick Thinking, Haste)
      "action-take-immediate",
    ],
  },
  /**
   * More out of one action than a basic one gives (1 damage, 1 clue, 1 evade, 1 move), as players use the
   * word: an ability without its action, engaging several enemies, and the four lists above, each also a
   * compound of its own. Not resources, which upkeep gives anyway.
   */
  "c-action-compression": {
    tags: [
      "action-trigger-ignoring-cost",
      "action-trigger-from-hand",
      "enemy-engage-with-you-multiple",
      ...moreThanAFight,
      ...moreThanAnInvestigation,
      ...moreThanAnEvasion,
      ...moreThanAMove,
    ],
  },
  /** The fights of `c-action-compression`. */
  "c-action-compression-fight": { tags: moreThanAFight },
  /** Its investigations. */
  "c-action-compression-investigate": { tags: moreThanAnInvestigation },
  /** Its evasions. */
  "c-action-compression-evade": { tags: moreThanAnEvasion },
  /** Its moves. */
  "c-action-compression-move": { tags: moreThanAMove },
  /** On arkham.life: Alessandra Zorzi, who parleys. */
  "c-parley": {
    tags: ["action-bold-parley", "action-support-parley"],
  },
});
