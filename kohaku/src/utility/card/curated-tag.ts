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
  /** Holds evidence. */
  evidence: [
    '05154', // Hawk-Eye Folding Camera
    '08086', // Michael Leigh (5)
    '09041', // Empirical Hypothesis
    '09043', // Dissection Tools
    '09045', // Research Notes
    '09059', // Damning Testimony
    '10042', // Microscope
    '10058', // Microscope (4)
    '11033', // Alton O'Connell
    '11038', // Oculus Mortuum
  ],
  /** Cancels a card or game effect (an attack, damage, a revelation), but not a chaos token. */
  cancelEffect: [
    '01023', // Dodge
    '01065', // Ward of Protection
    '02153', // Hypnotic Gaze
    '02261', // "I've had worse…" (4)
    '02302', // Dr. William T. Maleson
    '02307', // Ward of Protection (5)
    '03150', // Forewarned (1)
    '03156', // A Test of Will (1)
    '03157', // Devil's Luck (1)
    '03267', // Narrow Escape
    '03268', // Suggestion (4)
    '03270', // Ward of Protection (2)
    '03305', // Armor of Ardennes (5)
    '03314', // Infighting (3)
    '04111', // Perseverance
    '05021', // Delay the Inevitable
    '05033', // Eldritch Inspiration
    '05237', // Fortune or Fate (2)
    '05315', // "I've had worse…" (2)
    '06156', // "Fool me once..." (1)
    '07020', // Hand of Fate
    '07027', // Obfuscation
    '07031', // Ward of Radiance
    '07221', // Shield of Faith (2)
    '07267', // Ikiaq (3)
    '07273', // Purifying Corruption (4)
    '08021', // "Get behind me!"
    '08026', // Dodge (2)
    '08049', // Counterespionage (1)
    '08064', // Foresight (1)
    '08095', // Protective Gear (2)
    '08116', // Talisman of Protection
    '09054', // Dr. William T. Maleson (2)
    '09069', // Quick Getaway
    '09089', // Binder's Jar (1)
    '09102', // Idol of Xanatos
    '10059', // Ravenous Myconid (4)
    '11028', // Bulwark (2)
    '11043', // Misdirection (2)
    '11054', // "You've had worse..."
    '11063', // "You've had worse..." (4)
    '11071', // Spectral Shield
    '11100', // Dreams of the Clay (1)
    '11113', // Trench Armor (3)
    '11121', // Sacred Oath (5)
    '11122', // Sacred Oath (5)
    '11123', // Sacred Oath (5)
    '12026', // Counterattack (1)
    '54009', // Nine of Rods (3)
    '60106', // Flesh Ward
    '60420', // Eldritch Inspiration (1)
    '60423', // Hypnotic Gaze (2)
    '60472', // Blood Ward (2)
    '60513', // A Test of Will
    '60523', // A Test of Will (2)
  ],
  /** Cancels a chaos token. */
  cancelChaosToken: [
    '04110', // Counterspell (2)
    '05324', // Eucatastrophe (3)
    '06330', // Nightmare Bauble (3)
    '07116', // False Covenant (2)
    '07161', // Third Time's a Charm (2)
    '07190', // Blessing of Isis (3)
    '07195', // Curse of Aeons (3)
    '08126', // Heavy Furs
    '09023', // Custom Modifications
    '09049', // Analysis
    '10031', // Strong-Armed (1)
    '11039', // Uncanny Specimen
    '11040', // Correlate All Its Contents
    '11047', // Dial of Ancients (4)
    '60383', // Contingency (3)
    '60458', // Sacrificial Doll
  ],
  /** Ignores a card or game effect, such as a keyword, but not a chaos token or a cost. */
  ignoreEffect: [
    '03190', // .45 Automatic (2)
    '04104', // Marksmanship (1)
    '05032', // Deny Existence
    '05230', // Telescopic Sight (3)
    '05280', // Deny Existence (5)
    '06117', // Read the Signs
    '06241', // Empower Self (2)
    '06242', // Empower Self (2)
    '06243', // Empower Self (2)
    '08045', // Prophesiae Profana (5)
    '08118', // Enchanted Bow (2)
    '09073', // Dirty Fighting (2)
    '10077', // British Bull Dog (2)
    '10096', // Mesmeric Influence (1)
    '10101', // Read the Signs (2)
    '60167', // Adapt and Overcome
    '60171', // M1911 (2)
    '60580', // Longbow (3)
  ],
  /** Ignores a chaos token, its effects or its modifier. */
  ignoreChaosToken: [
    '01071', // Grotesque Statue (4)
    '02190', // Defiance
    '02230', // Lucky Dice (2)
    '03304', // "Eat lead!" (2)
    '04032', // Dark Prophecy
    '04197', // Olive McBride
    '04198', // Defiance (2)
    '04202', // Against All Odds (2)
    '07110', // Sacred Covenant (2)
    '07307', // Lucky Dice (3)
    '10097', // Olive McBride (2)
    '10131', // Dawn Star (1)
    '11048', // Dial of Ancients (4)
    '11066', // Breath of the Sleeper
    '11067', // Eyes of the Dreamer
    '11069', // Katarina Sojka
    '11103', // Forbidden Sutra (2)
    '12068', // Mask of Silenus (1)
    '52002', // "Eat lead!"
    '60421', // Grotesque Statue (2)
    '60458', // Sacrificial Doll
  ],
  /** Reveals chaos tokens without a skill test that asks for it. */
  revealChaosToken: [
    '02153', // Hypnotic Gaze
    '03034', // Astral Travel
    '03197', // Recharge (2)
    '04199', // Premonition
    '05155', // Henry Wan
    '07031', // Ward of Radiance
    '07155', // Gaze of Ouraxsh (2)
    '07162', // Manipulate Destiny (2)
    '08048', // 21 or Bust
    '10024', // Absolution
    '10085', // Rod of Carnamagos
    '10091', // Speak to the Dead
    '10098', // Rod of Carnamagos (2)
    '60415', // Parallel Fates
    '60416', // Voice of Ra
    '60423', // Hypnotic Gaze (2)
    '60429', // Recharge (4)
    '60578', // Rope Trap (2)
  ],
  /** Reveals several chaos tokens at once, in a skill test or not. Not a token revealed in
   *  place of another. */
  revealMultipleChaosTokens: [
    '01071', // Grotesque Statue (4)
    '03304', // "Eat lead!" (2)
    '04032', // Dark Prophecy
    '04197', // Olive McBride
    '04202', // Against All Odds (2)
    '05155', // Henry Wan
    '07031', // Ward of Radiance
    '07155', // Gaze of Ouraxsh (2)
    '07162', // Manipulate Destiny (2)
    '08048', // 21 or Bust
    '08112', // "Hit me!"
    '10024', // Absolution
    '10085', // Rod of Carnamagos
    '10091', // Speak to the Dead
    '10097', // Olive McBride (2)
    '10098', // Rod of Carnamagos (2)
    '11048', // Dial of Ancients (4)
    '11066', // Breath of the Sleeper
    '11067', // Eyes of the Dreamer
    '11069', // Katarina Sojka
    '11103', // Forbidden Sutra (2)
    '12068', // Mask of Silenus (1)
    '52002', // "Eat lead!"
    '60416', // Voice of Ra
    '60421', // Grotesque Statue (2)
    '60458', // Sacrificial Doll
  ],
  /** Reduces the shroud of a location. */
  shroudReduction: [
    '01087', // Flashlight
    '03036', // Lantern
    '03266', // Arcane Insight (4)
    '04194', // Otherworldly Compass (2)
    '04270', // The Skeleton Key (2)
    '04272', // Winging It
    '04306', // Vantage Point
    '07021', // Cryptographic Cipher
    '09026', // Breach the Door
    '09117', // Old Keyring (3)
    '10108', // Matchbox
    '12083', // Old Compass (2)
    '12088', // Hand-Crank Flashlight
    '52009', // Lantern (2)
    '60507', // Old Keyring
    '60558', // Old Compass
  ],
  /** Reduces the difficulty of a skill test, or the fight or evade of an enemy. See
   *  `shroudReduction` for that of a location. */
  difficultyReduction: [
    '02228', // Expose Weakness (1)
    '02272', // Fine Clothes
    '03028', // Stealth
    '03108', // Anatomical Diagrams
    '04033', // Improvised Weapon
    '04195', // Expose Weakness (3)
    '04312', // Impromptu Barrier
    '05157', // Wither
    '05321', // Wither (4)
    '06115', // Momentum (1)
    '09025', // Bolas
    '09048', // Map the Area
    '09052', // Existential Riddle (1)
    '09100', // Makeshift Trap
    '09101', // Grizzled
    '09112', // Gumption (1)
    '09122', // Flashlight (3)
    '11092', // Improvised Weapon (2)
    '52005', // Stealth (3)
    '60530', // Quick Learner (4)
  ],
  /** Looks at cards of the encounter deck. Not those that reveal or search it. */
  encounterDeckLook: [
    '01061', // Scrying
    '02232', // Alyssa Graham
    '03236', // Scrying (3)
    '05116', // Scroll of Secrets
    '05188', // Scroll of Secrets (3)
    '05189', // Scroll of Secrets (3)
    '06110', // First Watch
    '08066', // Parallel Fates (2)
    '60415', // Parallel Fates
  ],
  /** Deals damage to an enemy, or adds to it, other than by its own Fight ability
   *  (`Card.actions`). */
  dealDamage: [
    '01018', // Beat Cop
    '01021', // Guard Dog
    '01024', // Dynamite Blast
    '01025', // Vicious Blow
    '01028', // Beat Cop (2)
    '01052', // Sneak Attack
    '01066', // Blinding Light
    '01069', // Blinding Light (2)
    '01082', // Aquinnah (1)
    '02106', // Brother Xavier (1)
    '02113', // Oops!
    '02153', // Hypnotic Gaze
    '02299', // Vicious Blow (2)
    '02308', // Aquinnah (3)
    '03036', // Lantern
    '03106', // Heroic Rescue
    '03148', // Ambush (1)
    '03152', // Sneak Attack (2)
    '03229', // Mano a Mano (1)
    '04104', // Marksmanship (1)
    '04155', // Hatchet Man
    '04193', // Custom Ammunition (3)
    '04230', // Ancient Stone (4)
    '04269', // Coup de Grâce
    '05151', // Alice Luxley
    '05274', // Agency Backup (5)
    '05277', // Small Favor
    '06166', // Brute Force (1)
    '06234', // Heroic Rescue (2)
    '06281', // Delilah O'Rourke (3)
    '07155', // Gaze of Ouraxsh (2)
    '07162', // Manipulate Destiny (2)
    '07261', // Enchant Weapon (3)
    '07262', // Nephthys (4)
    '07268', // Flute of the Outer Gods (4)
    '08026', // Dodge (2)
    '08041', // Archive of Conduits (4)
    '08086', // Michael Leigh (5)
    '08107', // Ice Pick (3)
    '08129', // Call for Backup (2)
    '09027', // Grievous Wound
    '09034', // Guard Dog (2)
    '09058', // Gray's Anatomy (5)
    '09078', // Clean Sneak (4)
    '09087', // Explosive Ward
    '09105', // Exploit Weakness
    '10031', // Strong-Armed (1)
    '10041', // Dr. Charles West III
    '10073', // Stir the Pot
    '10074', // Vamp
    '10081', // Vamp (3)
    '10083', // Stir the Pot (5)
    '10094', // Drain Essence
    '10112', // Elaborate Distraction
    '10116', // Long Shot
    '10119', // "Devil" (2)
    '10131', // Dawn Star (1)
    '11026', // Hunter's Mark (1)
    '11027', // Alice Luxley (2)
    '11031', // Quick Shot (3)
    '11038', // Oculus Mortuum
    '11047', // Dial of Ancients (4)
    '11055', // Bum's Rush
    '11056', // Intimidation
    '11072', // Whispers of Doom
    '11074', // Sword Cane (2)
    '11105', // Name Your Price (2)
    '11120', // On Their Heels (5)
    '12016', // Bodyguard
    '12026', // Counterattack (1)
    '12027', // Bodyguard (2)
    '12058', // Cloak of Resonance
    '12079', // "Shove off!"
    '50002', // Dynamite Blast (2)
    '51009', // Oops! (2)
    '52009', // Lantern (2)
    '60125', // Mano a Mano (2)
    '60129', // Dynamite Blast (3)
    '60130', // Taunt (3)
    '60207', // Disc of Itzamna
    '60229', // Forbidden Tome (3)
    '60233', // The Necronomicon (5)
    '60409', // Ineffable Truth
    '60423', // Hypnotic Gaze (2)
    '60427', // Ineffable Truth (3)
    '60432', // Ineffable Truth (5)
    '60473', // Retribution (2)
    '60477', // Blood Curse (3)
    '60578', // Rope Trap (2)
    '60581', // Makeshift Bomb (3)
  ],
  /** Draws cards from an investigator's deck, by a search too. Not cards that were set aside. */
  drawCards: [
    '01031', // Old Book of Lore
    '01043', // Cryptic Research (4)
    '01046', // Pickpocketing
    '01063', // Arcane Initiate
    '01075', // Rabbit's Foot
    '01084', // Lucky! (2)
    '01089', // Guts
    '01090', // Perception
    '01091', // Overpower
    '01092', // Manual Dexterity
    '02019', // Taunt (2)
    '02020', // Laboratory Assistant
    '02021', // Strange Solution
    '02148', // Stand Together (3)
    '02186', // Preposterous Sketches
    '02194', // Emergency Cache (2)
    '02269', // Jewel of Aureolus (3)
    '02273', // Moment of Respite (3)
    '03026', // No Stone Unturned
    '03195', // Pickpocketing (2)
    '03196', // Quantum Flux
    '03198', // Madame Labranche
    '03231', // Eureka!
    '03271', // Arcane Initiate (3)
    '03307', // No Stone Unturned (5)
    '04023', // Tooth of Eztli
    '04024', // Unearth the Ancients
    '04026', // Decorated Skull
    '04107', // Lucky Cigarette Case
    '04149', // Second Wind
    '04195', // Expose Weakness (3)
    '04201', // Take Heart
    '04234', // Sacrifice (1)
    '04267', // Feed the Mind (3)
    '04269', // Coup de Grâce
    '04276', // Timeworn Brand (5)
    '04309', // All In (5)
    '05153', // Mr. "Rook"
    '05155', // Henry Wan
    '05159', // Drawing Thin
    '05192', // Enchanted Blade (3)
    '05194', // Grisly Totem (3)
    '05231', // Knowledge is Power
    '05280', // Deny Existence (5)
    '05318', // Glimpse the Unthinkable (5)
    '05319', // "You owe me one!"
    '06026', // Easy Mark (1)
    '06111', // Daring
    '06116', // Scroll of Prophecies
    '06157', // Self-Sacrifice
    '06159', // Dream-Enhancing Serum
    '06199', // Three Aces (1)
    '06202', // Word of Command (2)
    '06205', // Lucid Dreaming (2)
    '06278', // Surprising Find (1)
    '06279', // Old Book of Lore (3)
    '06284', // Nothing Left to Lose (3)
    '07023', // Deep Knowledge
    '07024', // Plan of Action
    '07037', // Tempt Fate
    '07192', // Cryptic Grimoire (4)
    '07196', // Unrelenting (1)
    '07224', // "Lucky" Penny (2)
    '08031', // Forced Learning
    '08032', // Jeremiah Kirby
    '08039', // Unearth the Ancients (2)
    '08044', // Archive of Conduits (4)
    '08049', // Counterespionage (1)
    '08051', // Untimely Transaction (1)
    '08054', // Money Talks (2)
    '08066', // Parallel Fates (2)
    '08079', // Blood Will Have Blood (2)
    '08102', // Protecting the Anirniq (2)
    '09040', // Alchemical Distillation
    '09041', // Empirical Hypothesis
    '09044', // Grim Memoir
    '09056', // Surgical Kit (3)
    '09078', // Clean Sneak (4)
    '09086', // Eldritch Initiation
    '09104', // End of the Road
    '09107', // Predator or Prey
    '09109', // At a Crossroads (1)
    '09114', // Katja Eastbank (2)
    '09115', // Heed the Dream (2)
    '10032', // Second Wind (2)
    '10040', // Chemistry Set
    '10048', // Thorough Inquiry
    '10052', // Gabriel Carillo (1)
    '10079', // Bewitching (3)
    '10115', // Wrong Place, Right Time
    '11024', // Ready for Anything
    '11039', // Uncanny Specimen
    '11041', // Cosmic Revelation (1)
    '11049', // Antikythera (5)
    '11052', // String Along
    '11053', // "Where's the party?"
    '11062', // Robert Castaigne (4)
    '11092', // Improvised Weapon (2)
    '11093', // Last Chance (3)
    '11106', // True Awakening (2)
    '12036', // Gather Intel
    '12040', // Mysterious Grimoire (2)
    '12043', // Unbridled Knowledge (5)
    '12060', // Jim Culver
    '12084', // On the Brink (2)
    '50010', // Rabbit's Foot (3)
    '51003', // Preposterous Sketches (2)
    '51004', // Strange Solution (4)
    '51005', // Contraband (2)
    '53005', // Decorated Skull (3)
    '54003', // The World • XXI (3)
    '60115', // Glory
    '60126', // Overpower (2)
    '60130', // Taunt (3)
    '60209', // Feed the Mind
    '60210', // Forbidden Tome
    '60213', // Whitton Greene
    '60221', // Glimpse the Unthinkable (1)
    '60223', // Whitton Greene (2)
    '60226', // Mind over Matter (2)
    '60228', // Perception (2)
    '60233', // The Necronomicon (5)
    '60259', // Scroll of the Pharaohs
    '60264', // Psychoanalysis
    '60268', // Establish Motive
    '60278', // Psychoanalysis (3)
    '60320', // Liquid Courage (1)
    '60322', // Daring Maneuver (2)
    '60325', // Manual Dexterity (2)
    '60326', // Lucky Cigarette Case (3)
    '60374', // The Grapevine (2)
    '60411', // Crystal Pendulum
    '60424', // Guts (2)
    '60479', // Jim Culver (4)
    '60528', // Lucky! (3)
    '60565', // Hidden Shelter
    '60567', // Stalk Prey
    '60577', // Respite (2)
  ],
  /** Gains from a failed skill test, or softens it: an effect after failing, another attempt,
   *  getting the card back, or failing by another amount. Not those that turn it into a
   *  success. */
  failBenefit: [
    '01075', // Rabbit's Foot
    '01079', // "Look what I found!"
    '02113', // Oops!
    '02309', // Try and Try Again (3)
    '04034', // Dumb Luck
    '04159', // Try and Try Again (1)
    '04200', // Live and Learn
    '04201', // Take Heart
    '05195', // Grisly Totem (3)
    '06157', // Self-Sacrifice
    '07035', // Predestined
    '08114', // Precious Memento (4)
    '08115', // Precious Memento (4)
    '09041', // Empirical Hypothesis
    '09110', // Lifeline (1)
    '10065', // British Bull Dog
    '10077', // British Bull Dog (2)
    '10114', // Stall for Time
    '10122', // Mariner's Compass (2)
    '10126', // Token of Faith (3)
    '11046', // Dial of Ancients (4)
    '11111', // Nose to the Grindstone (3)
    '12079', // "Shove off!"
    '12083', // Old Compass (2)
    '12084', // On the Brink (2)
    '50010', // Rabbit's Foot (3)
    '51009', // Oops! (2)
    '60411', // Crystal Pendulum
    '60505', // .18 Derringer
    '60506', // Grimm's Fairy Tales
    '60508', // Granny Orne
    '60515', // Grit Your Teeth
    '60522', // .18 Derringer (2)
    '60524', // "Look what I found!" (2)
    '60525', // Dumb Luck (2)
    '60526', // Unexpected Courage (2)
    '60527', // Granny Orne (3)
    '60529', // Chainsaw (4)
    '60555', // Daniel Jameson
    '60558', // Old Compass
    '60569', // On the Brink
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
