import { cardClass, CardClass, type Card, type ClassSlots } from '@5argon/arkham-kohaku';

type ColorTable = Record<CardClass | 'multiclass', string>;

const TEXT: ColorTable = {
	[CardClass.Guardian]: 'text-guardian-700 dark:text-guardian-300',
	[CardClass.Seeker]: 'text-seeker-700 dark:text-seeker-300',
	[CardClass.Rogue]: 'text-rogue-700 dark:text-rogue-300',
	[CardClass.Mystic]: 'text-mystic-700 dark:text-mystic-300',
	[CardClass.Survivor]: 'text-survivor-700 dark:text-survivor-300',
	[CardClass.Neutral]: 'text-neutral-700 dark:text-neutral-300',
	multiclass: 'text-multiclass-700 dark:text-multiclass-300'
};

const BORDER: ColorTable = {
	[CardClass.Guardian]: 'border-guardian-700 dark:border-guardian-300',
	[CardClass.Seeker]: 'border-seeker-700 dark:border-seeker-300',
	[CardClass.Rogue]: 'border-rogue-700 dark:border-rogue-300',
	[CardClass.Mystic]: 'border-mystic-700 dark:border-mystic-300',
	[CardClass.Survivor]: 'border-survivor-700 dark:border-survivor-300',
	[CardClass.Neutral]: 'border-neutral-700 dark:border-neutral-300',
	multiclass: 'border-multiclass-700 dark:border-multiclass-300'
};

const FRAME: ColorTable = {
	[CardClass.Guardian]: 'border-guardian-600 dark:border-guardian-400',
	[CardClass.Seeker]: 'border-seeker-600 dark:border-seeker-400',
	[CardClass.Rogue]: 'border-rogue-600 dark:border-rogue-400',
	[CardClass.Mystic]: 'border-mystic-600 dark:border-mystic-400',
	[CardClass.Survivor]: 'border-survivor-600 dark:border-survivor-400',
	[CardClass.Neutral]: 'border-neutral-600 dark:border-neutral-400',
	multiclass: 'border-multiclass-600 dark:border-multiclass-400'
};

const FRAME_ACCENT: ColorTable = {
	[CardClass.Guardian]: 'border-guardian-500',
	[CardClass.Seeker]: 'border-seeker-500',
	[CardClass.Rogue]: 'border-rogue-500',
	[CardClass.Mystic]: 'border-mystic-500',
	[CardClass.Survivor]: 'border-survivor-500',
	[CardClass.Neutral]: 'border-neutral-500',
	multiclass: 'border-multiclass-500'
};

const BACKGROUND: ColorTable = {
	[CardClass.Guardian]: 'bg-guardian-300 dark:bg-guardian-800',
	[CardClass.Seeker]: 'bg-seeker-300 dark:bg-seeker-800',
	[CardClass.Rogue]: 'bg-rogue-300 dark:bg-rogue-800',
	[CardClass.Mystic]: 'bg-mystic-300 dark:bg-mystic-800',
	[CardClass.Survivor]: 'bg-survivor-300 dark:bg-survivor-800',
	[CardClass.Neutral]: 'bg-neutral-300 dark:bg-neutral-800',
	multiclass: 'bg-multiclass-300 dark:bg-multiclass-800'
};

const BACKGROUND_DARKER: ColorTable = {
	[CardClass.Guardian]: 'bg-guardian-200 dark:bg-guardian-900',
	[CardClass.Seeker]: 'bg-seeker-200 dark:bg-seeker-900',
	[CardClass.Rogue]: 'bg-rogue-200 dark:bg-rogue-900',
	[CardClass.Mystic]: 'bg-mystic-200 dark:bg-mystic-900',
	[CardClass.Survivor]: 'bg-survivor-200 dark:bg-survivor-900',
	[CardClass.Neutral]: 'bg-neutral-200 dark:bg-neutral-900',
	multiclass: 'bg-multiclass-200 dark:bg-multiclass-900'
};

const BACKGROUND_LIGHTER: ColorTable = {
	[CardClass.Guardian]: 'bg-guardian-400 dark:bg-guardian-600',
	[CardClass.Seeker]: 'bg-seeker-400 dark:bg-seeker-600',
	[CardClass.Rogue]: 'bg-rogue-400 dark:bg-rogue-600',
	[CardClass.Mystic]: 'bg-mystic-400 dark:bg-mystic-600',
	[CardClass.Survivor]: 'bg-survivor-400 dark:bg-survivor-600',
	[CardClass.Neutral]: 'bg-neutral-400 dark:bg-neutral-600',
	multiclass: 'bg-multiclass-400 dark:bg-multiclass-600'
};

function pick(table: ColorTable, slots: ClassSlots | undefined): string {
	if (slots === undefined) return table[CardClass.Neutral];
	return table[cardClass.isMulticlass(slots) ? 'multiclass' : slots.class1];
}

type Classed = Pick<Card, 'cardClass'>;

/** Text in the card's class color. */
export const getCardColorClass = (card: Classed): string => pick(TEXT, card.cardClass);

/** A border in the card's class color, such as around its deck. */
export const getCardColorClassBorder = (card: Classed): string => pick(BORDER, card.cardClass);

/** The outer border of a small picture of the card. */
export const getCardFrameClass = (card: Classed): string => pick(FRAME, card.cardClass);

/** The thin border inside {@link getCardFrameClass}. */
export const getCardFrameAccentClass = (card: Classed): string =>
	pick(FRAME_ACCENT, card.cardClass);

/** A background in a class's color. */
export function getCardColorClassBackground(
	slots: ClassSlots | undefined,
	tone?: 'darker' | 'lighter'
): string {
	if (tone === 'darker') return pick(BACKGROUND_DARKER, slots);
	if (tone === 'lighter') return pick(BACKGROUND_LIGHTER, slots);
	return pick(BACKGROUND, slots);
}
