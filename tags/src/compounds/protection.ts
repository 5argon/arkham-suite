import { defineCompounds } from "../define.ts";

/** Every way of helping another investigator: all of c-support, and the start of c-multiplayer. */
const helpsOthers = [
  "deck-draw-investigator",
  { type: "deck-search-investigator", unless: { yours: true } },
  "deck-look-investigator",
  "deck-reveal-investigator",
  "heal-damage-investigator",
  "heal-horror-investigator",
  { type: "heal-damage-ally", unless: { yours: true } },
  { type: "heal-horror-ally", unless: { yours: true } },
  // the performing investigator may be another player (Survival Instinct, Eureka!, Take Heart)
  "location-move-investigator-performer",
  "commit-benefits-performer",
  // moving an investigator you choose (Shortcut), and giving one an action (Guidance, Lifeline)
  "location-move-investigator-any",
  { type: "action-additional", where: { target: "investigator" } },
  { type: "action-take-immediate", where: { target: "investigator" } },
  // taking hits for others, and of the moves only those between investigators
  "tank-redirect-attack",
  "tank-redirect-encounter",
  "tank-redirect-damage-horror",
  { type: "tank-move-damage-horror", where: { scope: "cross-investigator" } },
  // giving a teammate resources or an asset (Teamwork, Untimely Transaction), or leaving one for
  // anyone to take (Pitchfork: a weapon their deckbuilding may not allow), or committing to their test
  "gain-resource-investigator",
  "control-transfer-asset",
  "commit-other-investigator",
  // your skill added to another investigator's test (Double Team)
  { type: "stats-mod-add-stat", where: { toOthers: true } },
  // canceling an attack on another investigator at your location (Dodge, Bulwark), or their treachery or
  // encounter card (A Test of Will, Dark Insight)
  { type: "cancel-attack", where: { others: true } },
  { type: "cancel-revelation", where: { others: true } },
  { type: "cancel-encounter-effect", where: { others: true } },
  // helping an investigator wherever they are (Ward of Protection (2), Money Talks (2))
  "target-investigator-any-location",
] as const;

export const protection = defineCompounds({
  /** On arkham.life: Carson Sinclair and Preston Fairmont, who help the others best. */
  "c-support": {
    tags: helpsOthers,
  },
  "c-support-remote": {
    // support that reaches a teammate who isn't with you: at a connecting location or anywhere
    tags: ["target-investigator-connecting-location", "target-investigator-any-location"],
    onlyWith: ["c-support"],
  },
  "c-multiplayer": {
    tags: [
      ...helpsOthers,
      // drawing on a teammate's cards for your own use (A Chance Encounter, Copycat, Flare)
      "play-area-play-from-investigator",
      { type: "deck-search-investigator", where: { yours: true } },
      { type: "commit-found-card", where: { source: "investigator-discard" } },
      // passing your encounter card to them ("You handle this one!")
      "encounter-offload",
      // resources moving between you, your own handed over or theirs taken (Charles Ross, Esq., I'll Pay You Back!)
      "gain-resource-move-investigator",
      // an enemy engaged with them (Blackjack, Oops!)
      "target-enemy-engaged-with-another",
    ],
  },
  /**
   * On arkham.life: Daniela Reyes's healing, and Mark Harrigan, who heals to take more damage. Left out
   * of what pays back for being hurt (Hank Samson, Isabelle Barnes, Marie Lambeau).
   */
  "c-heal-damage": {
    tags: [
      "heal-damage-you",
      "heal-damage-investigator",
      "heal-damage-ally",
      "heal-damage-self",
      { type: "heal-plus", where: { kind: "damage" } },
    ],
  },
  /**
   * On arkham.life: Left out of what pays back for being hurt (Hank Samson, Isabelle Barnes, Marie
   * Lambeau).
   */
  "c-heal-horror": {
    tags: [
      "heal-horror-you",
      "heal-horror-investigator",
      "heal-horror-ally",
      "heal-horror-self",
      { type: "heal-plus", where: { kind: "horror" } },
    ],
  },
  "c-heal-ally": {
    tags: [
      "heal-damage-ally",
      "heal-horror-ally",
    ],
  },
  /** On arkham.life: Calvin Wright, who gets stronger near defeat. */
  "c-critical": {
    tags: [
      { type: "condition-sanity", where: { comparison: "max" } },
      { type: "condition-health", where: { comparison: "max" } },
      { type: "condition-damage-on-you", unless: { comparison: "max" } },
      { type: "condition-horror-on-you", unless: { comparison: "max" } },
    ],
  },
  /**
   * On arkham.life: Calvin Wright and Daniela Reyes, who take hits for the team. Left out of what keeps
   * Calvin alive near defeat.
   */
  "c-tank": {
    tags: [
      "tank-redirect-attack",
      "tank-redirect-encounter",
      "tank-redirect-damage-horror",
      // scope "self" (Tommy Muldoon) protects no one else
      { type: "tank-move-damage-horror", where: { scope: "cross-investigator" } },
    ],
  },
  /**
   * On arkham.life: Diana Stanley, whose ability puts a card that cancels beneath her (with her Twilight
   * Blade's skills).
   */
  "c-cancel-effect": {
    tags: [
      "cancel-attack",
      "cancel-damage",
      "cancel-horror",
      "cancel-encounter-draw",
      "cancel-encounter-effect",
      "cancel-revelation",
      "cancel-failed-test-effects",
      "doom-cancel",
      "cancel-own-effect",
      "cancel-weakness-draw",
    ],
  },
  /**
   * On arkham.life: Diana Stanley, whose ability puts a card that ignores beneath her (with her Twilight
   * Blade's skills).
   */
  "c-ignore-effect": {
    tags: [
      "ignore-damage",
      "ignore-horror",
      "ignore-lose-action",
      "ignore-lose-resource",
      "ignore-discard-from-hand",
      "ignore-use-instead-of",
      { type: "enemy-ignore-keyword", unless: { loses: true } },
      "location-ignore-effects",
      "aoo-ignore",
    ],
  },
});
