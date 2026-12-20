import { CardType, Product } from '@5argon/arkham-kohaku';

/**
 * A card that a correction is about.
 */
export interface ErratumCard {
	code: string;
	/**
	 * Its name on the patch, when that's more than the name of the card, such as which side of an act.
	 */
	name?: string;
	/**
	 * Its number on the patch, when that isn't the one of `code`.
	 */
	number?: string;
	/**
	 * It's about the back: side b of an act or agenda, or a location before it's revealed.
	 */
	back?: true;
	/**
	 * An agenda with a picture over the whole card and its text in a box at the bottom.
	 */
	fullArt?: true;
}

/**
 * The document that added a correction, such as `faq-2.5` or `grimoire-1.2`, as in
 * https://github.com/arkham-build/arkhamlcg-metadata, whose list `yarn render:errata:check` compares with.
 */
export type Citation = `${'faq' | 'grimoire'}-${number}.${number}`;

/**
 * One correction, in the words of the FAQ or the Grimoire. `**bold**`, `*italic*`, `[[Trait]]` and symbols like
 * `[reaction]` are as in other texts of the site.
 */
export interface Erratum {
	citation: Citation;
	cards: ErratumCard[];
	text: string;
}

export interface ErrataPatch {
	/**
	 * The kind of card it lies under while playing. Acts and agendas are wide, everything else is tall,
	 * and the side with the correction is laid out the same way.
	 */
	patches: CardType;
	errata: Erratum[];
}

export interface GuideErratum {
	citation: Citation;
	/**
	 * Where it is in the campaign guide.
	 */
	titles: string[];
	/**
	 * A line starting with `- ` is a bullet point, and with `-- ` a sub-bullet.
	 */
	text: string;
}

/**
 * Everything corrected in one campaign guide, on one card. A Return To box is with the campaign it
 * revisits.
 */
export interface GuideErrata {
	product: Product;
	/**
	 * Its name on the card, when the guide isn't about the whole product.
	 */
	name?: string;
	errata: GuideErratum[];
}

export const errataPatches: ErrataPatch[] = [
	// The Dunwich Legacy
	{
		patches: CardType.Asset,
		errata: [
			{
				citation: 'faq-1.3',
				cards: [{ code: '02040' }],
				text: 'This card’s [reaction] ability should read: “After you draw a non-weakness card, discard that card…”'
			}
		]
	},
	{
		patches: CardType.Enemy,
		errata: [
			{
				citation: 'faq-1.2',
				cards: [{ code: '02078' }],
				text: 'This enemy’s traits should be “[[Humanoid. Criminal. Elite.]]”'
			}
		]
	},
	{
		patches: CardType.Asset,
		errata: [
			{
				citation: 'faq-1.2',
				cards: [{ code: '02079' }],
				text: 'The “[[Human]]” trait on this card should read “[[Humanoid]]” instead.'
			}
		]
	},
	{
		patches: CardType.Enemy,
		errata: [
			{
				citation: 'faq-1.2',
				cards: [{ code: '02097' }, { code: '02098' }],
				text: 'The “[[Human]]” trait on each of these cards should read “[[Humanoid]]” instead.'
			}
		]
	},
	{
		patches: CardType.Location,
		errata: [
			{
				citation: 'faq-1.1',
				cards: [{ code: '02205', name: 'Burned Ruins (revealed)' }],
				text: 'This card’s first ability should read: “**Forced** – After you fail a skill test while investigating the Burned Ruins: Flip 1 clue token on the Burned Ruins to its doom side.”'
			}
		]
	},
	{
		patches: CardType.Act,
		errata: [
			{
				citation: 'faq-1.6',
				cards: [{ code: '02277', name: 'Act 1b—A Sacrifice Made', back: true }],
				text: 'The two instructions on this card should be reversed, as follows: “Remove all clues from each location in play. The arcane presence masking the path further up the hill has faded. Reveal Ascending Path.”'
			}
		]
	},
	// The Path to Carcosa
	{
		patches: CardType.Treachery,
		errata: [
			{
				citation: 'faq-1.2',
				cards: [{ code: '03102' }],
				text: 'This card’s **Revelation** ability should read: “Discard [[Item]] assets from your play area and/or from your hand…”'
			}
		]
	},
	{
		patches: CardType.Agenda,
		errata: [
			{
				citation: 'faq-1.2',
				cards: [
					{ code: '03121', name: 'Agenda 1a—The Truth is Hidden' },
					{ code: '03122', name: 'Agenda 2a—Ransacking the Manor' },
					{ code: '03123', name: 'Agenda 3a—Secrets Better Left Hidden' }
				],
				text: 'The first ability on each of these agendas should read: “Skip the ‘Place 1 doom on the current agenda’ step of the Mythos phase.”'
			}
		]
	},
	{
		patches: CardType.Location,
		errata: [
			{
				citation: 'faq-1.2',
				cards: [
					{ code: '03130', name: 'Historical Society (Historical Museum)' },
					{ code: '03132', name: 'Historical Society (Historical Museum)' }
				],
				text: 'This location’s ability should read: “While investigating this location, your [intellect] cannot be increased.”'
			}
		]
	},
	{
		patches: CardType.Location,
		errata: [
			{
				citation: 'faq-1.2',
				cards: [{ code: '03178' }, { code: '03179' }, { code: '03180' }, { code: '03181' }],
				text: 'Each of these locations should not have the “[[Arkham Asylum]]” trait.'
			}
		]
	},
	{
		patches: CardType.Location,
		errata: [
			{
				citation: 'faq-1.3',
				cards: [{ code: '03252' }],
				text: 'This location’s ability should read: “…If you succeed, look at the revealed side of any Catacombs location in play.”'
			}
		]
	},
	{
		patches: CardType.Enemy,
		errata: [
			{
				citation: 'faq-1.3',
				cards: [{ code: '03258' }],
				text: 'This enemy’s ability should read: “…If you succeed, look at the revealed side of any Catacombs location in play.”'
			}
		]
	},
	{
		patches: CardType.Agenda,
		errata: [
			{
				citation: 'faq-1.3',
				cards: [{ code: '03319', name: 'Agenda 3a—Madness Dies' }],
				text: 'This act’s second ability should read: “Hastur cannot be defeated unless an investigator ‘knows the secret.’”'
			}
		]
	},
	{
		patches: CardType.Treachery,
		errata: [
			{
				citation: 'faq-1.4',
				cards: [{ code: '03338' }],
				text: 'This card’s **Revelation** ability should read: “Discard cards from your play area and/or from your hand…”'
			}
		]
	},
	// The Forgotten Age
	{
		patches: CardType.Act,
		errata: [
			{
				citation: 'faq-2.4',
				cards: [{ code: '04127', name: 'Act 2d—In Shadowed Talons', back: true }],
				text: 'The first line of mechanical text on this card should read: “Search all in- and out-of-play areas for a Hunting Nightgaunt…”'
			}
		]
	},
	// The Circle Undone
	{
		patches: CardType.Agenda,
		errata: [
			{
				citation: 'faq-1.6',
				cards: [{ code: '05163', name: 'Agenda 2a—Death’s Approach' }],
				text: 'This card’s ability should read: “Locations cannot be flipped to their non-[[Spectral]] side.”'
			}
		]
	},
	{
		patches: CardType.Act,
		errata: [
			{
				citation: 'faq-1.6',
				cards: [{ code: '05164', name: 'Act 1a—In Pursuit of the Dead' }],
				text: 'This card’s ability should read: “Locations cannot be flipped to their [[Spectral]] side.”'
			}
		]
	},
	{
		patches: CardType.Story,
		errata: [
			{
				citation: 'faq-1.6',
				cards: [
					{ code: '05178b', name: 'Unfinished Business (Bring me to him…)' },
					{ code: '05178d', name: 'Unfinished Business (Burn…let it burn…)', number: '178b' },
					{ code: '05178f', name: 'Unfinished Business (They stole it from me…)', number: '178b' }
				],
				text: 'This card’s first ability should read: “Keep this card in your threat area (this side faceup). If you are eliminated, flip it over.”'
			}
		]
	},
	{
		patches: CardType.Story,
		errata: [
			{
				citation: 'faq-1.6',
				cards: [{ code: '05178h', name: 'Unfinished Business (My bones…)', number: '178b' }],
				text: 'This card’s first ability should read: “Keep this card in your threat area (this side faceup). If you are eliminated, flip it over.”'
			},
			{
				citation: 'faq-1.6',
				cards: [{ code: '05178h', name: 'Unfinished Business (My bones…)', number: '178b' }],
				text: 'This card’s [action] ability should read: “If you are at Heretics’ Graves…”'
			}
		]
	},
	{
		patches: CardType.Act,
		errata: [
			{
				citation: 'faq-1.7',
				cards: [{ code: '05329', name: 'Act 1b—Palace of the Old Ones', back: true }],
				text: 'This card’s second line of game text should read: “Shuffle each empty space into its owner’s deck and each location in play other than Hideous Palace into the Cosmos.”'
			}
		]
	},
	{
		patches: CardType.Act,
		errata: [
			{
				citation: 'faq-2.4',
				cards: [{ code: '05330', name: 'Act 2a—In Azathoth’s Domain' }],
				text: 'This card’s clue threshold should be 2 [per_investigator].'
			}
		]
	},
	{
		patches: CardType.Act,
		errata: [
			{
				citation: 'faq-1.7',
				cards: [{ code: '05330', name: 'Act 2b—Nucleus of the Universe', back: true }],
				text: 'This card’s second line of game text should read: “Shuffle each empty space into its owner’s deck and each location in play other than Court of the Great Old Ones into the Cosmos.”'
			}
		]
	},
	// Return to The Circle Undone
	{
		patches: CardType.Location,
		errata: [
			{
				citation: 'faq-2.1',
				cards: [
					{ code: '54027', number: '27a' },
					{ code: '54027', number: '27b', back: true },
					{ code: '54028', number: '28a' },
					{ code: '54028', number: '28b', back: true }
				],
				text: 'This card’s ability should read: “Victorian Halls is connected to Wine Cellar, and vice versa.”'
			}
		]
	},
	{
		patches: CardType.Treachery,
		errata: [
			{
				citation: 'faq-2.0',
				cards: [{ code: '54040' }],
				text: 'This card’s second bullet point should end with: “Otherwise, place it in the spectral encounter discard pile.”'
			}
		]
	},
	{
		patches: CardType.Location,
		errata: [
			{
				citation: 'faq-2.0',
				cards: [{ code: '54060' }],
				text: 'The last sentence of this card’s **Cosmos** ability should instead read: “You may choose not to move to Winding Gulf and instead place 1 doom on Azathoth.”'
			}
		]
	},
	{
		patches: CardType.Treachery,
		errata: [
			{
				citation: 'faq-2.0',
				cards: [{ code: '54068' }],
				text: 'The triggering condition on this card’s first **Forced** ability read: “After you leave attached location” instead of “when you leave attached location.”'
			}
		]
	},
	// The Dream-Eaters
	{
		patches: CardType.Asset,
		errata: [
			{
				citation: 'faq-2.0',
				cards: [{ code: '06144' }, { code: '06224' }],
				text: 'The triggering condition on these cards’ **Forced** abilities should read: “If Virgil Gray leaves play” instead of “if Virgil Gray is defeated.”'
			}
		]
	},
	{
		patches: CardType.Story,
		errata: [
			{
				citation: 'faq-2.5',
				cards: [{ code: '06214b' }],
				text: 'This card’s first effect should read: “Discard each enemy here. Move each investigator here to the Moon-Forest. Remove this card from the game.”'
			}
		]
	},
	{
		patches: CardType.Act,
		errata: [
			{
				citation: 'faq-1.9',
				cards: [{ code: '06253', name: 'Act 3a—The Black Expanse' }],
				text: 'This card’s **Forced** ability should read: “After an enemy with 1 or more clues on it is defeated: Take control of each of those clues.”'
			}
		]
	},
	// The Innsmouth Conspiracy
	{
		patches: CardType.Act,
		errata: [
			{
				citation: 'faq-1.9',
				cards: [{ code: '07315', name: 'Act 1a—Back into the Depths' }],
				text: 'This card’s **Objective** ability should read: “…you may choose to advance” instead of “…advance.”'
			}
		]
	},
	{
		patches: CardType.Enemy,
		errata: [
			{
				citation: 'faq-2.0',
				cards: [
					{ code: '07330a', name: 'Dagon (Deep in Slumber)' },
					{ code: '07331a', name: 'Hydra (Deep in Slumber)' }
				],
				text: 'The triggering condition on each of these cards’ **Forced** abilities should read: “At the end of the investigation phase” instead of “at the end of the round.”'
			}
		]
	},
	// Edge of the Earth
	{
		patches: CardType.Scenario,
		errata: [
			{
				citation: 'faq-2.1',
				cards: [{ code: '08596', number: '96a' }],
				text: 'This card’s [cultist] effect should read “If you fail, after this test ends…”'
			},
			{
				citation: 'faq-2.1',
				cards: [{ code: '08596', number: '96b', back: true }],
				text: 'This card’s [cultist] effect should read “After this test ends…”'
			}
		]
	},
	{
		patches: CardType.Location,
		errata: [
			{
				citation: 'faq-2.1',
				cards: [{ code: '08635' }],
				text: 'This card’s ability should read: “Choose 3 locations other than Hidden Tunnel and reveal them…”'
			}
		]
	},
	{
		patches: CardType.Enemy,
		errata: [
			{
				citation: 'faq-2.1',
				cards: [{ code: '08669' }],
				text: 'This card’s **Forced** ability should read: “…activated seal: Protoplasmic Mass readies and resolves the enemy phase again *(it resolves its hunter keyword and attacks a second time)*. (Limit once per phase.)”'
			}
		]
	},
	// The Scarlet Keys
	{
		patches: CardType.Agenda,
		errata: [
			{
				citation: 'faq-2.2',
				cards: [{ code: '09521', name: 'Agenda 1b—The Risen Dead', back: true }],
				text: 'This card’s first sentence should end with: “…for a [[Risen]] or [[Ghoul]] enemy and spawn it at a random location.”'
			}
		]
	},
	{
		patches: CardType.Agenda,
		errata: [
			{
				citation: 'faq-2.1',
				cards: [{ code: '09546', name: 'Agenda 1b—Bamboozled!', back: true }],
				text: 'This card’s second paragraph should read: “Find the location with a target on it nearest to La Chica Roja (or her mini-card)…”'
			}
		]
	},
	{
		patches: CardType.Agenda,
		errata: [
			{
				citation: 'faq-2.1',
				cards: [{ code: '09562', name: 'Special Agenda—Seeing Red', fullArt: true }],
				text: 'This card loses all story text and gains: “**Forced** – When this agenda would advance by reaching its doom threshold: Each investigator is defeated and suffers 1 mental trauma.”'
			}
		]
	},
	{
		patches: CardType.Agenda,
		errata: [
			{
				citation: 'faq-2.1',
				cards: [{ code: '09567', name: 'Agenda 1b—In a Shadow of Voidlight', back: true }],
				text: 'This card’s first paragraph, starting on line 3, should read: “…or search the encounter deck and discard pile for a [[Cultist]] enemy and draw it; it gains concealed 1…”'
			}
		]
	},
	{
		patches: CardType.Act,
		errata: [
			{
				citation: 'faq-2.1',
				cards: [{ code: '09569', name: 'Act 2b—Talisman Discovered', back: true }],
				text: 'The last line of this act’s third paragraph should read: “Set each concealed mini-card aside, out of play,” instead of “Remove each concealed mini-card from the game.”'
			}
		]
	},
	{
		patches: CardType.Agenda,
		errata: [
			{
				citation: 'faq-2.1',
				cards: [{ code: '09570', name: 'Special Agenda—The Chase', fullArt: true }],
				text: 'This card’s second objective now reads: “If an enemy with The Twisted Antiprism is at Galata Docks, or if the investigator with The Twisted Antiprism is defeated, proceed…”'
			}
		]
	},
	{
		patches: CardType.Act,
		errata: [
			{
				citation: 'faq-2.1',
				cards: [{ code: '09598', name: 'Act 2b—Truths Untold', back: true }],
				text: 'The last line of this act’s first paragraph should read: “Set each concealed mini-card aside, out of play,” instead of “Remove each concealed mini-card from the game.”'
			}
		]
	},
	{
		patches: CardType.Location,
		errata: [
			{
				citation: 'faq-2.1',
				cards: [{ code: '09688' }],
				text: 'This card’s ability should read: “…end of your turn. If each surviving investigator has resigned, immediately advance to act 3b.”'
			}
		]
	},
	{
		patches: CardType.Enemy,
		errata: [
			{
				citation: 'faq-2.3',
				cards: [{ code: '09720' }],
				text: 'This card’s constant ability should read: “…concealed mini-cards at its location cannot be exposed via player card effects.”'
			}
		]
	},
	// The Feast of Hemlock Vale
	{
		patches: CardType.Asset,
		errata: [
			{
				citation: 'faq-2.3',
				cards: [{ code: '10522' }],
				text: 'This card’s ability should read: “When a scenario card or weakness card effect would discard…”'
			}
		]
	},
	{
		patches: CardType.Location,
		errata: [
			{
				citation: 'faq-2.3',
				cards: [{ code: '10578' }],
				text: 'This card should have the [[Cave]] trait.'
			}
		]
	},
	{
		patches: CardType.Location,
		errata: [
			{
				citation: 'faq-2.4',
				cards: [{ code: '10634' }],
				text: 'This card’s [reaction] ability should be a “**Forced** –” ability.'
			}
		]
	},
	// The Drowned City
	{
		patches: CardType.Act,
		errata: [
			{
				citation: 'faq-2.4',
				cards: [{ code: '11519', name: 'Act 1a—Descend into the Abyss' }],
				text: 'This act’s **Objective** should read: “…you may advance.”'
			}
		]
	},
	{
		patches: CardType.Act,
		errata: [
			{
				citation: 'faq-2.4',
				cards: [{ code: '11520', name: 'Act 1a—Ascend the Wall' }],
				text: 'This act’s **Objective** should read: “…you may advance.”'
			}
		]
	},
	{
		patches: CardType.Location,
		errata: [
			{
				citation: 'faq-2.4',
				cards: [{ code: '11595', back: true }],
				text: 'The first sentence of this card’s unrevealed side should instead read: “Core of the Vault cannot be flooded and investigators cannot move into it.”'
			}
		]
	},
	{
		patches: CardType.Enemy,
		errata: [
			{
				citation: 'faq-2.5',
				cards: [{ code: '11605' }],
				text: 'This card’s **Forced** ability should read: “…Slitherer in Darkness moves directly to the flooded location…”'
			}
		]
	},
	{
		patches: CardType.Agenda,
		errata: [
			{
				citation: 'faq-2.5',
				cards: [
					{ code: '11674', name: 'Agenda 1a—Beneath the City', number: '174a', fullArt: true }
				],
				text: 'This card’s **Forced** ability should read: “…Immediately advance (do not remove doom from cards in play).”'
			}
		]
	},
	{
		patches: CardType.Agenda,
		errata: [
			{
				citation: 'faq-2.4',
				cards: [{ code: '11691b', name: 'Agenda 2b—Ritual of Binding', number: '191', back: true }],
				text: 'The first sentence on the back of this agenda should read: “If this agenda advanced by reaching its doom threshold, each investigator is defeated. Otherwise…”'
			}
		]
	},
	{
		patches: CardType.Asset,
		errata: [
			{
				citation: 'faq-2.4',
				cards: [{ code: '11753a' }],
				text: 'The first **Forced** ability on this card should read: “When you reveal a location or put a location into play: Remove…”'
			}
		]
	},
	// Children of Blood
	{
		patches: CardType.Location,
		errata: [
			{
				citation: 'grimoire-1.2',
				cards: [{ code: '13051' }],
				text: 'This card’s [action] ability should read “…Fight ([combat]). You attack Zburamoarte…”'
			}
		]
	},
	// Standalone and parallel scenarios
	{
		patches: CardType.Asset,
		errata: [
			{
				citation: 'faq-2.3',
				cards: [{ code: '82023' }, { code: '82024' }, { code: '82025' }, { code: '82026' }],
				text: 'The first line of these cards should read: “Limit 1 [[Mask]] per investigator.”'
			}
		]
	},
	{
		patches: CardType.Enemy,
		errata: [
			{
				citation: 'faq-1.7',
				cards: [{ code: '84029' }],
				text: 'This card’s first ability should read: “**Forced** – When Otherworldly Meddler would take damage from an attack: Remove 1 doom from Otherworldly Meddler. Then, reduce the damage dealt by 1.”'
			}
		]
	},
	{
		patches: CardType.Location,
		errata: [
			{
				citation: 'faq-2.4',
				cards: [{ code: '90071', name: 'Inner Chamber (Relics of the Past)' }],
				text: 'This card’s [action] ability should read: “…draw 1 non-location card revealed in this way and check your supplies. If you have chalk, you may choose 1 additional non-location card revealed and draw it…”'
			}
		]
	}
];

export const guideErrata: GuideErrata[] = [
	{
		product: Product.TheDunwichLegacyCampaignExpansion,
		errata: [
			{
				citation: 'faq-1.1',
				titles: ['Blood on the Altar, resolutions section'],
				text: 'In the “If no resolution was reached” resolution, between the third and fourth bullet points, add the following bullet point: “If Dr. Henry Armitage is not listed under ‘Sacrificed to Yog-Sothoth’ in your Campaign Log, record that *Dr. Henry Armitage survived The Dunwich Legacy*.”'
			}
		]
	},
	{
		product: Product.ThePathToCarcosaCampaignExpansion,
		errata: [
			{
				citation: 'faq-1.2',
				titles: ['Echoes of the Past, resolutions section'],
				text: 'The final bullet point in Resolution 2 should read: “Then, add 2 [elder_thing] tokens to the chaos bag.”'
			},
			{
				citation: 'faq-2.0',
				titles: ['The Last King, Resolutions 1–3', 'The Unspeakable Oath, setup'],
				text: 'The “[[Lunatic]]” trait should read “[[Possessed]]” wherever it appears, instead.'
			},
			{
				citation: 'faq-2.0',
				titles: ['Interlude I: Lunacy’s Reward', 'The Last King, Resolutions 1–3'],
				text: 'The name of Interlude I should read “Skeptic’s Reward,” instead.'
			},
			{
				citation: 'faq-1.2',
				titles: ['The Unspeakable Oath, “Interlude II: Lost Soul” section'],
				text: 'The first part of this interlude should read:\n“If an investigator resigned with the asset version of Daniel Chesterfield under their control, proceed to **Daniel Survived**.\nIf the enemy version of Daniel Chesterfield was in play when the scenario ended, proceed to **Daniel Was Possessed**.\nIf neither of the above are true, proceed to **Daniel Did Not Survive**.”'
			}
		]
	},
	{
		product: Product.TheForgottenAgeCampaignExpansion,
		errata: [
			{
				citation: 'faq-1.41',
				titles: ['The Depths of Yoth, “Intro 8” section'],
				text: 'After the game text in this intro, add the following text:\n“In your Campaign Log, cross off *the investigators found the missing relic* and record *the relic is missing*.”'
			},
			{
				citation: 'faq-1.5',
				titles: ['The Boundary Beyond, “Silent Journey” intro sidebar'],
				text: 'The effect of this sidebar should read:\n“Each investigator begins this scenario with 2 fewer cards in their opening hand.”'
			},
			{
				citation: 'faq-1.5',
				titles: ['Interlude V: The Darkness, “Growing Concern” sidebar'],
				text: 'The effect of this sidebar should read:\n“Depending on your difficulty mode, add the following chaos token to the chaos bag for the remainder of the campaign: Easy: –3, Standard: –4, Hard: –5, Expert: –7”'
			},
			{
				citation: 'faq-1.8',
				titles: ['Return to Threads of Fate'],
				text: 'Add the following bullet point to the resolution of this scenario:\n- If the Harbinger of Valusia entered play during this scenario:\n-- If it is in the victory display, cross out “the Harbinger is still alive” in your Campaign Log.\n-- If it is still in play or is set aside, next to “the Harbinger is still alive” in your Campaign Log, record in parentheses how much damage is on the Harbinger of Valusia, replacing the number that was previously in parentheses.'
			}
		]
	},
	{
		product: Product.TheCircleUndoneCampaignExpansion,
		errata: [
			{
				citation: 'faq-1.5',
				titles: ['The Witching Hour, Setup'],
				text: 'The third bullet point should read:\n“Put 5 Witch-Haunted Woods locations into play as follows:\nIn player order, each investigator puts 1 random Witch-Haunted Woods location into play *in front of him or her*, until there are exactly 5 Witch-Haunted Woods locations in play (see “Lost and Separated,” below). *For example: In a 1-player game, there should be 5 Witch-Haunted Woods in front of that investigator. In a 2-player game, there should be 3 Witch-Haunted Woods in front of the lead investigator and 2 Witch-Haunted Woods in front of the other investigator. In a 3-player game, there should be 2 Witch-Haunted Woods in front of the lead investigator, 2 Witch-Haunted Woods in front of the next investigator, and 1 Witch-Haunted Woods in front of the final investigator. In a 4-player game, there should be 2 Witch-Haunted Woods in front of the lead investigator, and 1 Witch-Haunted Woods in front of each other investigator.*”'
			},
			{
				citation: 'faq-1.5',
				titles: ['The Wages of Sin, resolutions section'],
				text: 'The first line should read: “**If no resolution was reached and at least one investigator resigned:** Proceed to **Resolution 1**.”'
			},
			{
				citation: 'faq-2.0',
				titles: ['Interlude IV: Twist of Fate'],
				text: 'The effect of both the second and third bullets should read:\n“Depending on your difficulty mode, add the following chaos token to the chaos bag for the remainder of the campaign: Easy: –3, Standard: –4, Hard: –5, Expert: –7”'
			},
			{
				citation: 'faq-2.0',
				titles: ['Return to Before the Black Throne'],
				text: 'Resolution 5 should read “**Resolution 6.**”'
			}
		]
	},
	{
		product: Product.TheScarletKeysCampaignExpansion,
		errata: [
			{
				citation: 'faq-2.1',
				titles: ['Sanguine Shadows, Setup'],
				text: 'Replace the seventh bullet point with the following:\n- Find the double-sided La Chica Roja card, flip her to her enemy side, and resolve her concealed keyword, distributing each of those concealed mini-cards as evenly as possible among each location with a target.'
			},
			{
				citation: 'faq-2.1',
				titles: ['Dogs of War, Resolution 6'],
				text: 'Replace the second bullet point with the following *(including its sub-bullets)*:\n- In your Campaign Log, record the following:\n-- *You haven’t seen the last of the Claret Knight.*\n-- *You haven’t seen the last of the Beast in a Cowl of Crimson.*'
			},
			{
				citation: 'faq-2.2',
				titles: ['On Thin Ice, Resolution 2'],
				text: 'Add the following text to the third bullet of this resolution:\n- If no investigator controlled the Sable Glass at the end of the scenario, choose an investigator to be its bearer. Update the Campaign Log accordingly.'
			},
			{
				citation: 'faq-2.2',
				titles: ['Shades of Suffering, Setup'],
				text: 'Add the following after the fourth bullet point:\n- Gather each decoy mini-card and the Tzu San Niang mini-card and set them aside, out of play.'
			},
			{
				citation: 'faq-2.1',
				titles: ['Congress of the Keys, Setup (v.I)', 'Congress of the Keys, Setup (v.III)'],
				text: 'The bullet points that instructs players to “Gather each decoy mini-card and each of the following mini-cards” should come before the bullet point that instructs you to “Find each [[Coterie]] enemy…”'
			},
			{
				citation: 'faq-2.2',
				titles: ['Congress of the Keys, Setup (v.II)'],
				text: 'Add the following sub-bullet after the fourth bullet point:\n-- Remove all other [[Coterie]] enemies from the game.'
			}
		]
	},
	{
		product: Product.TheFeastOfHemlockValeCampaignExpansion,
		errata: [
			{
				citation: 'faq-2.3',
				titles: ['The Feast of Hemlock Vale Campaign Setup'],
				text: 'The Expert chaos bag setup should include a –7 token instead of one of the –6 tokens.'
			},
			{
				citation: 'faq-2.3',
				titles: ['Written in Rock, “The Cave-In 4”'],
				text: 'The third sub-bullet of the third bullet point should read: “Place the set-aside Prismatic Shard story asset at the bottommost location in column 5.”'
			},
			{
				citation: 'faq-2.3',
				titles: ['Hemlock House, Setup'],
				text: 'The seventh bullet point should read “Set all five Fire! treacheries and each copy of Out of the Walls and Pulled In aside, out of play. If it is not in play, remove the Little Sylvie story asset from the game.”'
			},
			{
				citation: 'faq-2.2',
				titles: ['The Twisted Hollow'],
				text: 'Add the following rules text before **Intro 1**:\nYou **cannot** play this scenario unless it is **Night 1**.'
			},
			{
				citation: 'faq-2.2',
				titles: ['The Longest Night'],
				text: 'Add the following rules text before **Intro 1**:\nYou **cannot** play this scenario unless it is **Night 2**.'
			},
			{
				citation: 'faq-2.3',
				titles: ['Prelude: Dawn of the Final Day, Codex 7'],
				text: 'The first bullet point under **Judith 2** should read: “Take control of Judith Park. When this prelude ends, set Judith Park aside, out of play.”'
			},
			{
				citation: 'faq-2.2',
				titles: ['Prelude: The Final Evening, Codex 6'],
				text: 'The first line of this codex should read “If Gideon told the tale of…”'
			},
			{
				citation: 'faq-2.3',
				titles: ['Prelude: The Final Evening, Codex 13'],
				text: 'The last line of the first box in this codex should end with: “…under your control. You cannot trigger their codex during this prelude.”'
			}
		]
	},
	{
		product: Product.TheDrownedCityCampaignExpansion,
		errata: [
			{
				citation: 'faq-2.4',
				titles: ['The Apiary, Scenario Setup (v.II)'],
				text: 'The fifth bullet point should end with “and *The Inescapable* encounter set.”'
			},
			{
				citation: 'faq-2.4',
				titles: ['The Doom of Arkham, Scenario Setup - Part I'],
				text: 'Replace the fifth bullet point with:\n- Gather the Randall Tillinghast enemy, all earned artifacts, and the Horror in Clay story asset and set them aside, out of play.'
			},
			{
				citation: 'faq-2.5',
				titles: ['Achievement List'],
				text: 'The “In the Deep End” achievement should read: “…after every eligible location has been fully flooded.”'
			}
		]
	},
	{
		product: Product.ChildrenOfBlood,
		errata: [
			{
				citation: 'grimoire-1.2',
				titles: ['Children of Blood page 21, Blood Money, Setup'],
				text: 'When gathering encounter sets for this scenario, also gather the **Infected** encounter set.'
			},
			{
				citation: 'grimoire-1.2',
				titles: ['Children of Blood page 25, Blood Money, Codex A'],
				text: 'The final line of this codex should read “…any investigator may trigger any of these codices again.”'
			}
		]
	},
	{
		product: Product.TheBlobThatAteEverything,
		errata: [
			{
				citation: 'faq-1.6',
				titles: ['The Blob That Ate Everything, resolutions section'],
				text: 'Resolution 3 should read “**Resolution 2.**”'
			},
			{
				citation: 'faq-2.2',
				titles: ['The Blob That Ate Everything, Resolution 2'],
				text: 'Add “Alien Instruments”, “Corrosive Cloud”, and “G-Men” to the list of assets in play that can be added to an investigator’s deck. *(Note: These assets are found in The Blob That Ate Everything ELSE.)*'
			}
		]
	},
	{
		product: Product.ParallelInvestigators,
		name: 'Red Tide Rising',
		errata: [
			{
				citation: 'faq-2.0',
				titles: ['Red Tide Rising, resolutions section'],
				text: 'The first sentence should read “**If no resolution was reached and at least one investigator resigned…**”'
			}
		]
	}
];

/**
 * Corrections of encounter cards that get no patch, for `yarn render:errata:check` to pass over.
 */
export const leftOut: { citation: Citation; codes: string[]; why: string }[] = [
	{
		citation: 'faq-2.0',
		codes: ['03061', '03095', '03096', '03184'],
		why: 'Lunatic to Possessed is about too many cards to patch each time one is in play.'
	}
];
