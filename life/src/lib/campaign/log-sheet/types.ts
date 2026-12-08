import type { ChaosToken } from '@5argon/arkham-kohaku';

/**
 * The official campaign log sheets and where a record's data is written on them. Coordinates are in
 * PDF points from the page's top-left; `life/scripts/campaign-log-sheets/README.md` explains the
 * slot kinds and ids.
 */

/** One page of a campaign log, with every place data is written on it. */
export interface LogSheet {
	/** `<campaign>-<page>`, also the image's name. */
	sheet: string;
	/** Base campaign-data code; a Return To uses its base's sheets. */
	campaign: string;
	page: number;
	/** Page size in points. */
	size: [number, number];
	/** The colour the sheet's own handwriting is printed in. */
	ink: string;
	slots: LogSheetSlot[];
}

interface SlotBase {
	id: string;
	x: number;
	y: number;
	/** Degrees, clockwise, around `x, y`. */
	angle?: number;
	/** Set when the slot has no place on the sheet. */
	skip?: string;
	/** Written in this colour instead of the sheet's ink, to match what is printed around it (The
	 *  Innsmouth Conspiracy's brown suspect boxes). */
	ink?: string;
	/** A soft halo of this colour behind the writing, so it reads on a dark print (TDC's glyph words
	 *  on the rubbing). */
	glow?: string;
}

export type LogSheetSlot =
	| (SlotBase & { kind: 'text'; w: number; size?: number; align?: 'center' })
	| (SlotBase & {
			kind: 'area';
			w: number;
			h: number;
			size?: number;
			line?: number;
			/** Boxes (`x, y, w, h`) to fill in order instead of the whole area, to step around what's
			 *  printed on it (Children of Blood's blood splatter). They turn with the area. */
			parts?: [number, number, number, number][];
			/** A list that doesn't fit one column at full size goes into two side by side before it
			 *  shrinks (Killed and Insane Investigators). */
			columns?: 2;
	  })
	| (SlotBase & { kind: 'check'; s: number })
	| (SlotBase & { kind: 'boxes'; s: number; n: number; dx?: number; dy?: number })
	| (SlotBase & { kind: 'grid'; s: number; n: number; dx: number; dy: number; cols: number })
	| (SlotBase & { kind: 'strike'; w: number });

/** One line of a written list; a crossed-off entry is struck through. */
export interface SheetLine {
	text: string;
	crossed?: boolean;
	/** Tally marks after the words ("the plan is underway" and a mark per firework hidden). */
	tally?: number;
}

/** What a record writes into a slot. */
export type SlotValue =
	| { kind: 'text'; text: string }
	| { kind: 'lines'; lines: SheetLine[] }
	| { kind: 'tick' }
	/** Boxes or calendar spots ticked from the first. */
	| { kind: 'count'; n: number }
	/** Tally marks: four strokes and a fifth across them for every five. */
	| { kind: 'tally'; n: number }
	| { kind: 'strike' }
	/** Chaos tokens drawn as coins, one per token. */
	| { kind: 'tokens'; tokens: ChaosToken[] }
	/** Photos pasted in, one per investigator. */
	| { kind: 'photos'; photos: SheetPhoto[] }
	/** Pictures set side by side along an area (EotE's seals), each `aspect` wide for its height. */
	| { kind: 'images'; images: { href: string; aspect: number }[] };

/** An investigator's photo: their card's square art, and what keeps its tilt and torn edge the same
 *  every time it's drawn. */
export interface SheetPhoto {
	code: string;
	seed: string;
}
