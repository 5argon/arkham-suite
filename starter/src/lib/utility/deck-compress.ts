import type { AhdbDeck, CardCode } from '@5argon/arkham-kohaku';
import {
	CompactDeck,
	Faction,
	CustomizableEntry,
	CustomizationOption,
	CustomizationDetails,
	Skill
} from '$lib/proto/generated/deck';
import type { PartialMessage } from '@protobuf-ts/runtime';

/**
 * One card as a number of 21 bits: the deck it's in (bits 0-1: 0 main, 1 side, 2 cards ignoring the
 * deck limit, 3 extra), its quantity less 1 (bits 2-3), then its code (bits 4-20).
 */
function parseCardEntry(code: CardCode, quantity: number = 1, deckType: number = 0): number {
	const cardCodeInt = parseInt(code, 10);
	return (cardCodeInt << 4) | ((quantity - 1) << 2) | deckType;
}

function cardEntryToCode(entry: number): CardCode {
	const packed = entry;
	const cardCodeInt = (packed >> 4) & 0x1ffff;
	return cardCodeInt.toString().padStart(5, '0');
}

function cardEntryToCodeAndQty(entry: number): {
	code: CardCode;
	quantity: number;
	deckType: number;
} {
	const packed = entry;
	const deckType = packed & 0x3;
	const quantityMinus1 = (packed >> 2) & 0x3;
	const quantity = quantityMinus1 + 1;
	const cardCodeInt = (packed >> 4) & 0x1ffff;
	const code = cardCodeInt.toString().padStart(5, '0');
	return { code, quantity, deckType };
}

function factionStringToEnum(
	faction: 'guardian' | 'seeker' | 'rogue' | 'mystic' | 'survivor' | undefined
): Faction {
	if (!faction) return Faction.FACTION_UNSPECIFIED;
	switch (faction) {
		case 'guardian':
			return Faction.GUARDIAN;
		case 'seeker':
			return Faction.SEEKER;
		case 'rogue':
			return Faction.ROGUE;
		case 'mystic':
			return Faction.MYSTIC;
		case 'survivor':
			return Faction.SURVIVOR;
		default:
			return Faction.FACTION_UNSPECIFIED;
	}
}

function factionEnumToString(
	faction: Faction
): 'guardian' | 'seeker' | 'rogue' | 'mystic' | 'survivor' | undefined {
	switch (faction) {
		case Faction.GUARDIAN:
			return 'guardian';
		case Faction.SEEKER:
			return 'seeker';
		case Faction.ROGUE:
			return 'rogue';
		case Faction.MYSTIC:
			return 'mystic';
		case Faction.SURVIVOR:
			return 'survivor';
		default:
			return undefined;
	}
}

function skillStringToEnum(skill: 'willpower' | 'intellect' | 'combat' | 'agility'): Skill {
	switch (skill) {
		case 'willpower':
			return Skill.WILLPOWER;
		case 'intellect':
			return Skill.INTELLECT;
		case 'combat':
			return Skill.COMBAT;
		case 'agility':
			return Skill.AGILITY;
		default:
			return Skill.SKILL_UNSPECIFIED;
	}
}

function parseMetaIntoCompactDeck(
	metaString: string,
	compactDeck: PartialMessage<CompactDeck>
): void {
	if (!metaString || metaString === '{}') return;

	try {
		const meta = JSON.parse(metaString);

		if (meta.alternate_front) {
			compactDeck.alternateFront = parseCardEntry(meta.alternate_front);
		}
		if (meta.alternate_back) {
			compactDeck.alternateBack = parseCardEntry(meta.alternate_back);
		}

		if (meta.option_selected) {
			compactDeck.optionSelected = meta.option_selected;
		}

		// The spirit deck of the parallel Jim Culver, a list of codes with one copy each.
		if (typeof meta.extra_deck === 'string') {
			for (const code of meta.extra_deck.split(',').filter(Boolean)) {
				compactDeck.cards?.push(parseCardEntry(code, 1, 3));
			}
		}

		if (meta.deck_size_selected) {
			// The size (30, 40 or 50) takes 6 bits. Mandy Thompson picks a class too, in the bits above.
			const f = factionStringToEnum(meta.faction_selected);
			compactDeck.numberSelected = parseInt(meta.deck_size_selected, 10) | (f << 6);
		} else if (meta.faction_1 && meta.faction_2) {
			// Dual faction: pack both (faction_1 in bits 0-2, faction_2 in bits 3-5)
			const f1 = factionStringToEnum(meta.faction_1);
			const f2 = factionStringToEnum(meta.faction_2);
			compactDeck.numberSelected = (f1 & 0x7) | ((f2 & 0x7) << 3);
		} else if (meta.faction_selected) {
			const f = factionStringToEnum(meta.faction_selected);
			compactDeck.numberSelected = f & 0x7;
		}

		const customizables: CustomizableEntry[] = [];
		Object.entries(meta).forEach(([key, value]) => {
			if (key.startsWith('cus_') && typeof value === 'string') {
				const custCard = key.slice(4);
				const custSep = (value as string).split(',');

				const options: CustomizationOption[] = [];
				custSep.forEach((x) => {
					const custValue = x.split('|');
					if (custValue.length >= 2) {
						// Pack index (4 bits) and checked (3 bits) into single field
						const index = parseInt(custValue[0]);
						const checked = parseInt(custValue[1]);
						const packed = (index << 3) | (checked & 0x7);
						const option: PartialMessage<CustomizationOption> = {
							packed
						};

						if (custValue.length > 2) {
							const detailsString = custValue[2];
							const detailsSep = detailsString.split('^');
							const details: PartialMessage<CustomizationDetails> = {
								recordedCards: [],
								recordedTraits: [],
								recordedSkills: []
							};

							const skillStrings = ['willpower', 'intellect', 'combat', 'agility'];
							detailsSep.forEach((y) => {
								switch (y) {
									case 'willpower':
									case 'intellect':
									case 'combat':
									case 'agility':
										details.recordedSkills?.push(skillStringToEnum(y));
										break;
									default:
										if (y.match(/\d+/)) {
											details.recordedCards?.push(parseCardEntry(y));
										} else if (!skillStrings.includes(y)) {
											details.recordedTraits?.push(y);
										}
								}
							});

							option.details = details as CustomizationDetails;
						}

						options.push(option as CustomizationOption);
					}
				});

				if (options.length > 0) {
					customizables.push({
						forCard: parseCardEntry(custCard),
						options
					});
				}
			}
		});

		if (customizables.length > 0) {
			compactDeck.customizables = customizables;
		}
	} catch (error) {
		console.error('Failed to parse meta:', error);
	}
}

function reconstructMetaFromCompactDeck(compactDeck: CompactDeck): string {
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const meta: Record<string, any> = {};

	if (compactDeck.alternateFront) {
		meta.alternate_front = cardEntryToCode(compactDeck.alternateFront);
	}
	if (compactDeck.alternateBack) {
		meta.alternate_back = cardEntryToCode(compactDeck.alternateBack);
	}

	if (compactDeck.optionSelected) {
		meta.option_selected = compactDeck.optionSelected;
	}

	const extraDeck = compactDeck.cards.map(cardEntryToCodeAndQty).filter((x) => x.deckType === 3);
	if (extraDeck.length > 0) {
		meta.extra_deck = extraDeck.map((x) => x.code).join(',');
	}

	if (compactDeck.numberSelected) {
		// No deck size (30, 40 or 50) reads as two classes: one half of it is never a class.
		const number = compactDeck.numberSelected & 0x3f;
		const faction1 = factionEnumToString((number & 0x7) as Faction);
		const faction2 = factionEnumToString((number >> 3) as Faction);
		if (faction1 !== undefined && faction2 !== undefined) {
			meta.faction_1 = faction1;
			meta.faction_2 = faction2;
		} else if (faction1 !== undefined && number <= 0x7) {
			meta.faction_selected = faction1;
		} else {
			meta.deck_size_selected = number.toString();
			const faction = factionEnumToString((compactDeck.numberSelected >> 6) as Faction);
			if (faction !== undefined) meta.faction_selected = faction;
		}
	}

	if (compactDeck.customizables) {
		compactDeck.customizables.forEach((customizable) => {
			if (!customizable.forCard) return;

			const custCard = cardEntryToCode(customizable.forCard);
			const custValues: string[] = [];

			customizable.options.forEach((option) => {
				const index = option.packed >> 3;
				const checked = option.packed & 0x7;
				let custValue = `${index}|${checked}`;

				if (option.details) {
					const details: string[] = [];

					option.details.recordedCards.forEach((card) => {
						details.push(cardEntryToCode(card));
					});

					option.details.recordedTraits.forEach((trait) => {
						details.push(trait);
					});

					option.details.recordedSkills.forEach((skill) => {
						switch (skill) {
							case Skill.WILLPOWER:
								details.push('willpower');
								break;
							case Skill.INTELLECT:
								details.push('intellect');
								break;
							case Skill.COMBAT:
								details.push('combat');
								break;
							case Skill.AGILITY:
								details.push('agility');
								break;
						}
					});

					if (details.length > 0) {
						custValue += `|${details.join('^')}`;
					}
				}

				custValues.push(custValue);
			});

			if (custValues.length > 0) {
				meta[`cus_${custCard}`] = custValues.join(',');
			}
		});
	}

	return Object.keys(meta).length > 0 ? JSON.stringify(meta) : '{}';
}

/**
 * A deck as a base64url string of protobuf with only what matters, short enough for a QR code.
 */
export function compressDeckProtobuf(ahdbDeck: AhdbDeck): string {
	const cards: number[] = [];

	Object.entries(ahdbDeck.slots || {}).forEach(([code, qty]) => {
		cards.push(parseCardEntry(code, qty, 0));
	});

	Object.entries(ahdbDeck.sideSlots || {}).forEach(([code, qty]) => {
		cards.push(parseCardEntry(code, qty, 1));
	});

	Object.entries(ahdbDeck.ignoreDeckLimitSlots || {}).forEach(([code, qty]) => {
		cards.push(parseCardEntry(code, qty, 2));
	});

	const compactDeck: PartialMessage<CompactDeck> = {
		investigatorCode: parseCardEntry(ahdbDeck.investigator_code, 1, 0),
		cards,
		tabooId: ahdbDeck.taboo_id || 0
	};

	parseMetaIntoCompactDeck(ahdbDeck.meta || '{}', compactDeck);

	const binary = CompactDeck.toBinary(CompactDeck.create(compactDeck));

	const base64 = btoa(String.fromCharCode(...binary));
	const base64url = base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');

	return base64url;
}

export function decompressDeckProtobuf(compressed: string): AhdbDeck {
	try {
		let base64 = compressed.replace(/-/g, '+').replace(/_/g, '/');
		while (base64.length % 4) {
			base64 += '=';
		}

		const binaryString = atob(base64);
		const bytes = new Uint8Array(binaryString.length);
		for (let i = 0; i < binaryString.length; i++) {
			bytes[i] = binaryString.charCodeAt(i);
		}

		const compactDeck = CompactDeck.fromBinary(bytes);

		const slots: Record<CardCode, number> = {};
		const sideSlots: Record<CardCode, number> = {};
		const ignoreDeckLimitSlots: Record<CardCode, number> = {};

		compactDeck.cards.forEach((entry) => {
			const { code, quantity, deckType } = cardEntryToCodeAndQty(entry);
			switch (deckType) {
				case 0:
					slots[code] = quantity;
					break;
				case 1:
					sideSlots[code] = quantity;
					break;
				case 2:
					ignoreDeckLimitSlots[code] = quantity;
					break;
			}
		});

		return {
			id: 0,
			name: '',
			date_creation: new Date().toISOString(),
			date_update: new Date().toISOString(),
			description_md: '',
			user_id: null,
			investigator_code: compactDeck.investigatorCode
				? cardEntryToCode(compactDeck.investigatorCode)
				: '',
			investigator_name: '',
			slots,
			sideSlots,
			ignoreDeckLimitSlots,
			version: '0.1',
			xp: null,
			xp_spent: null,
			xp_adjustment: null,
			exile_string: null,
			taboo_id: compactDeck.tabooId,
			meta: reconstructMetaFromCompactDeck(compactDeck),
			tags: '',
			previous_deck: null,
			next_deck: null,
			problem: null
		};
	} catch (error) {
		throw new Error(
			`Failed to decompress protobuf deck: ${error instanceof Error ? error.message : 'Unknown error'}`,
			{ cause: error }
		);
	}
}
