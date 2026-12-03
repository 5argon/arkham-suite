/** Tailwind classes that tint an element with a card class's colour. Spelled out in full so the
 *  compiler sees every class name. */
export interface ClassTone {
	/** A filled bar or dot. */
	fill: string;
	text: string;
	border: string;
}

const TONES: Record<string, ClassTone> = {
	guardian: {
		fill: 'bg-guardian-500',
		text: 'text-guardian-700 dark:text-guardian-300',
		border: 'border-guardian-500'
	},
	seeker: {
		fill: 'bg-seeker-500',
		text: 'text-seeker-700 dark:text-seeker-300',
		border: 'border-seeker-500'
	},
	rogue: {
		fill: 'bg-rogue-500',
		text: 'text-rogue-700 dark:text-rogue-300',
		border: 'border-rogue-500'
	},
	mystic: {
		fill: 'bg-mystic-500',
		text: 'text-mystic-700 dark:text-mystic-300',
		border: 'border-mystic-500'
	},
	survivor: {
		fill: 'bg-survivor-500',
		text: 'text-survivor-700 dark:text-survivor-300',
		border: 'border-survivor-500'
	},
	neutral: {
		fill: 'bg-neutral-400 dark:bg-neutral-500',
		text: 'text-neutral-700 dark:text-neutral-300',
		border: 'border-neutral-400 dark:border-neutral-500'
	}
};

const PLAIN: ClassTone = {
	fill: 'bg-secondary-500',
	text: 'text-black dark:text-white',
	border: 'border-primary-300 dark:border-primary-600'
};

/** The tone of a card class; the site's accent for anything else. */
export function classTone(cls: string | null | undefined): ClassTone {
	return (cls && TONES[cls]) || PLAIN;
}
