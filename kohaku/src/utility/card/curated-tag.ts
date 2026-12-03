import { Card, CardCode } from '../../type/index.js';
import { isSignificantModifiedReprint } from './modified-reprint.js';

/**
 * Our own tags for player cards, beside the few ArkhamDB has (`Card.tags`). Which cards belong is our
 * judgement. Each card is listed by its original printing, and its reprints belong with it.
 */
export const curatedTags = {
  /** Puts Bless tokens in the bag, or plays off of them. */
  bless: [
    '07017', // Book of Psalms
    '07018', // Blessed Blade
    '07019', // Rite of Sanctification
    '07020', // Hand of Fate
    '07022', // Cryptic Grimoire
    '07030', // Tides of Fate
    '07031', // Ward of Radiance
    '07033', // Token of Faith
    '07034', // Keep Faith
    '07035', // Predestined
    '07036', // Beloved
    '07037', // Tempt Fate
    '07109', // Righteous Hunt (1)
    '07110', // Sacred Covenant (2)
    '07115', // Skeptic (1)
    '07120', // Paradoxical Covenant (2)
    '07122', // Ancient Covenant (2)
    '07153', // Radiant Smite (1)
    '07156', // Priest of Two Faiths (1)
    '07162', // Manipulate Destiny (2)
    '07190', // Blessing of Isis (3)
    '07194', // Tristan Botley (2)
    '07196', // Unrelenting (1)
    '07197', // Signum Crucis (2)
    '07220', // Holy Rosary (2)
    '07221', // Shield of Faith (2)
    '07224', // "Lucky" Penny (2)
    '07225', // Eye of the Djinn (2)
    '07229', // Spirit of Humanity (2)
    '07230', // Harmony Restored (2)
    '07262', // Nephthys (4)
    '07269', // A Watchful Peace (3)
    '07272', // Favor of the Sun (1)
    '07301', // Hallow (3)
    '07302', // Holy Spear (5)
    '07308', // Rite of Equilibrium (5)
    '07309', // Jacob Morrison (3)
    '10019', // Ancestral Token
    '10022', // Ofuda
    '10024', // Absolution
    '10025', // Guided by Faith
    '10029', // Purified
    '10034', // Blessed Blade (4)
    '10038', // Miracle Wish (5)
    '10104', // The Key of Solomon (4)
    '10105', // Seal of the Elders (5)
    '10124', // Keep Faith (2)
    '10125', // Providential (2)
    '10126', // Token of Faith (3)
    '10133', // Broken Diadem (5)
  ],
  /** Puts Curse tokens in the bag, or plays off of them. */
  curse: [
    '07022', // Cryptic Grimoire
    '07023', // Deep Knowledge
    '07026', // Dark Ritual
    '07028', // Faustian Bargain
    '07030', // Tides of Fate
    '07032', // Promise of Power
    '07033', // Token of Faith
    '07035', // Predestined
    '07037', // Tempt Fate
    '07112', // Stirring Up Trouble (1)
    '07113', // Blasphemous Covenant (2)
    '07115', // Skeptic (1)
    '07116', // False Covenant (2)
    '07117', // Armageddon
    '07118', // Eye of Chaos
    '07119', // Shroud of Shadows
    '07120', // Paradoxical Covenant (2)
    '07155', // Gaze of Ouraxsh (2)
    '07156', // Priest of Two Faiths (1)
    '07162', // Manipulate Destiny (2)
    '07191', // Cryptic Grimoire (4)
    '07192', // Cryptic Grimoire (4)
    '07193', // Ríastrad (1)
    '07194', // Tristan Botley (2)
    '07195', // Curse of Aeons (3)
    '07222', // Fey (1)
    '07224', // "Lucky" Penny (2)
    '07225', // Eye of the Djinn (2)
    '07226', // Armageddon (4)
    '07227', // Eye of Chaos (4)
    '07228', // Shroud of Shadows (4)
    '07229', // Spirit of Humanity (2)
    '07230', // Harmony Restored (2)
    '07263', // The Stygian Eye (3)
    '07265', // Geas (2)
    '07268', // Flute of the Outer Gods (4)
    '07271', // Favor of the Moon (1)
    '07306', // Justify the Means (3)
    '07307', // Lucky Dice (3)
    '07308', // Rite of Equilibrium (5)
    '10029', // Purified
    '10046', // Control Variable
    '10052', // Gabriel Carillo (1)
    '10055', // Esoteric Method (1)
    '10056', // Prismatic Spectacles (2)
    '10068', // Scrimshaw Charm
    '10075', // Diabolical Luck
    '10085', // Rod of Carnamagos
    '10091', // Speak to the Dead
    '10092', // Wicked Athame
    '10093', // Antediluvian Hymn
    '10095', // Accursed
    '10098', // Rod of Carnamagos (2)
    '10099', // Call the Beyond (2)
    '10104', // The Key of Solomon (4)
    '10105', // Seal of the Elders (5)
    '10126', // Token of Faith (3)
    '10131', // Dawn Star (1)
    '10133', // Broken Diadem (5)
  ],
  /**
   * The talents that spend resources to raise skill values, every level of each. Not Blood Pact, which
   * pays with doom.
   */
  resourceTalent: [
    '01017', // Physical Training
    '01034', // Hyperawareness
    '01049', // Hard Knocks
    '01062', // Arcane Studies
    '01077', // Dig Deep
    '02185', // Keen Eye (3)
    '02187', // Higher Education (3)
    '02189', // Streetwise (3)
    '02193', // Scrapper (3)
    '03107', // Combat Training (1)
    '03109', // Scientific Theory (1)
    '03111', // Moxie (1)
    '03113', // Grounded (1)
    '03115', // Plucky (1)
    '07152', // Keen Eye
    '07264', // Hyperawareness (4)
    '07266', // Hard Knocks (4)
    '07270', // Dig Deep (4)
    '08027', // Combat Training (3)
    '08040', // Scientific Theory (3)
    '08056', // Moxie (3)
    '08069', // Grounded (3)
    '08081', // Plucky (3)
    '12017', // Endurance
    '12035', // Sharp Rhetoric
    '12047', // Silver Tongue
    '12063', // Spiritual Intuition
    '12076', // Levelheaded
    '50001', // Physical Training (2)
    '50003', // Hyperawareness (2)
    '50005', // Hard Knocks (2)
    '50007', // Arcane Studies (2)
    '50009', // Dig Deep (2)
    '60131', // Physical Training (4)
    '60178', // Endurance (3)
    '60211', // Higher Education
    '60277', // Sharp Rhetoric (3)
    '60311', // Streetwise
    '60380', // Silver Tongue (3)
    '60428', // Arcane Studies (4)
    '60476', // Spiritual Intuition (3)
    '60511', // Scrapper
    '60579', // Levelheaded (3)
  ],
  /** Places doom for a benefit, or plays off of the doom on cards. */
  doomPlay: [
    '01063', // Arcane Initiate
    '02191', // Blood Pact (3)
    '02232', // Alyssa Graham
    '02267', // Moonlight Ritual
    '03112', // David Renfield
    '03271', // Arcane Initiate (3)
    '05034', // Prophesy
    '05235', // De Vermis Mysteriis (2)
    '07158', // Blood Pact
    '07159', // Abyssal Tome (2)
    '09082', // Ceremonial Sickle
    '09083', // Dowsing Rod
    '09084', // Hallowed Chalice
    '09085', // Onyx Pentacle
    '09088', // String of Curses
    '09090', // Ghastly Possession (1)
    '09092', // Elle Rubash (2)
    '09093', // Moonlight Ritual (2)
    '09094', // Sin-Eater (3)
    '09096', // Ceremonial Sickle (4)
    '09097', // Dowsing Rod (4)
    '09098', // Onyx Pentacle (4)
    '10084', // Cat Mask
    '11065', // Blood of Thoth
    '11072', // Whispers of Doom
    '12066', // Will of the Cosmos
    '60474', // Dread Curse of Azathoth (3)
  ],
  /** Searches an investigator's deck, or plays off of such a search. Not searches of bonded cards, the
   *  chaos bag, the collection, or only a discard pile. */
  deckSearch: [
    '01031', // Old Book of Lore
    '01032', // Research Librarian
    '01063', // Arcane Initiate
    '02115', // Flare (1)
    '02184', // Prepared for the Worst
    '03026', // No Stone Unturned
    '03158', // Calling in Favors
    '03231', // Eureka!
    '03264', // Stick to the Plan (3)
    '03271', // Arcane Initiate (3)
    '03307', // No Stone Unturned (5)
    '04021', // Dr. Elli Horowitz
    '04037', // Backpack
    '05153', // Mr. "Rook"
    '05196', // The Council's Coffer (2)
    '05283', // Anna Kaslow (4)
    '06023', // Astounding Revelation
    '06155', // Tetsuo Mori
    '06197', // Practice Makes Perfect
    '06202', // Word of Command (2)
    '06205', // Lucid Dreaming (2)
    '06278', // Surprising Find (1)
    '06279', // Old Book of Lore (3)
    '07223', // Guided by the Unseen (3)
    '09036', // Prepared for the Worst (2)
    '09047', // Captivating Discovery
    '10079', // Bewitching (3)
    '10080', // Dirty Deeds (3)
    '11080', // Eldritch Brand (5)
    '12023', // Right Tool for the Job
    '12040', // Mysterious Grimoire (2)
    '50010', // Rabbit's Foot (3)
    '53011', // Backpack (2)
    '60105', // Boxing Gloves
    '60127', // Boxing Gloves (3)
    '60159', // Protective Vest
    '60181', // Protective Vest (4)
    '60213', // Whitton Greene
    '60223', // Whitton Greene (2)
    '60260', // University Archivist
    '60268', // Establish Motive
    '60326', // Lucky Cigarette Case (3)
  ],
  /** Searches the encounter deck. */
  encounterDeckSearch: [
    '03263', // On the Hunt
    '06158', // Otherworld Codex (2)
    '08028', // On the Hunt (3)
    '09068', // Kicking the Hornet's Nest
    '11053', // "Where's the party?"
    '12051', // Paint the Town Red
    '60567', // Stalk Prey
  ],
  /** The Tarot assets of The Circle Undone and its Return-to box, and the cards that support them. */
  tarot: [
    '05023', // Ace of Swords (1)
    '05027', // Death • XIII (1)
    '05031', // The Moon • XVIII (1)
    '05035', // Four of Cups (1)
    '05039', // Five of Pentacles (1)
    '05040', // Ace of Rods (1)
    '05283', // Anna Kaslow (4)
    '54001', // The Star • XVII (3)
    '54003', // The World • XXI (3)
    '54005', // Knight of Swords (3)
    '54007', // The Hierophant • V (3)
    '54009', // Nine of Rods (3)
    '54011', // The Fool • 0 (3)
    '54012', // Moon Pendant (2)
    '54013', // Observed (4)
  ],
  /** The multi-class assets of The Circle Undone, and their upgrades, which are of one class each. */
  circleUndoneMultiClass: [
    '05115', // .45 Thompson
    '05116', // Scroll of Secrets
    '05117', // Tennessee Sour Mash
    '05118', // Enchanted Blade
    '05119', // Grisly Totem
    '05186', // .45 Thompson (Guardian 3)
    '05187', // .45 Thompson (Rogue 3)
    '05188', // Scroll of Secrets (Seeker 3)
    '05189', // Scroll of Secrets (Mystic 3)
    '05190', // Tennessee Sour Mash (Rogue 3)
    '05191', // Tennessee Sour Mash (Survivor 3)
    '05192', // Enchanted Blade (Guardian 3)
    '05193', // Enchanted Blade (Mystic 3)
    '05194', // Grisly Totem (Seeker 3)
    '05195', // Grisly Totem (Survivor 3)
  ],
} as const satisfies Record<string, readonly CardCode[]>;

export type CuratedTag = keyof typeof curatedTags;

/** Whether the card, or the card it reprints, has the tag. */
export function hasCuratedTag(card: Pick<Card, 'code' | 'duplicateOf'>, tag: CuratedTag): boolean {
  const codes: readonly CardCode[] = curatedTags[tag];
  if (codes.includes(card.code)) return true;
  return (
    card.duplicateOf !== undefined &&
    !isSignificantModifiedReprint(card) &&
    codes.includes(card.duplicateOf)
  );
}
