const ROMAN = [
	'I',
	'II',
	'III',
	'IV',
	'V',
	'VI',
	'VII',
	'VIII',
	'IX',
	'X',
	'XI',
	'XII',
	'XIII',
	'XIV',
	'XV'
];

/** The flashback numeral of the memory at `index` in `TIC_MEMORIES` (I to XV). */
export function ticFlashback(index: number): string {
	return ROMAN[index] ?? String(index + 1);
}
