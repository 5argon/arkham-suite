/** The illustrators with a widget on the Illustrator page, and which cards are theirs. */
import type { Card, CardCode } from '@5argon/arkham-kohaku';

export interface Illustrator {
	/** The widget's id and slug. */
	id: string;
	slug: string;
	name: string;
	/** Every way the cards credit them, when not only by the name. The name is how the newest cards
	 *  credit them. */
	credits?: readonly string[];
}

/** The 20 who painted the most player cards, most first. */
export const ILLUSTRATORS: readonly Illustrator[] = [
	{
		id: 'robLaskey',
		slug: 'rob-laskey',
		name: 'Rob Laskey',
		credits: ['Rob Laskey', 'Robert Laskey']
	},
	{
		id: 'pixoloidStudios',
		slug: 'pixoloid-studios',
		name: 'Pixoloid Studios',
		credits: ['Pixoloid Studios', 'Pixoloid Studios Ltd']
	},
	{ id: 'aleksanderKarcz', slug: 'aleksander-karcz', name: 'Aleksander Karcz' },
	{ id: 'tizianoBaracchi', slug: 'tiziano-baracchi', name: 'Tiziano Baracchi' },
	{ id: 'magaliVilleneuve', slug: 'magali-villeneuve', name: 'Magali Villeneuve' },
	{ id: 'drazenkaKimpel', slug: 'drazenka-kimpel', name: 'Drazenka Kimpel' },
	{ id: 'borjaPindado', slug: 'borja-pindado', name: 'Borja Pindado' },
	{ id: 'andreiaUgrai', slug: 'andreia-ugrai', name: 'Andreia Ugrai' },
	{ id: 'stanislavDikolenko', slug: 'stanislav-dikolenko', name: 'Stanislav Dikolenko' },
	{ id: 'linHsiang', slug: 'lin-hsiang', name: 'Lin Hsiang' },
	{ id: 'jbCasacop', slug: 'jb-casacop', name: 'JB Casacop' },
	{ id: 'johnPacer', slug: 'john-pacer', name: 'John Pacer' },
	{
		id: 'andersFiner',
		slug: 'anders-finer',
		name: 'Anders Finér',
		credits: ['Anders Finér', 'Anders Finer']
	},
	{
		id: 'stephenSomers',
		slug: 'stephen-somers',
		name: 'Stephen Somers',
		credits: ['Stephen Somers', 'Stephen Sommers']
	},
	{ id: 'mauroDalBo', slug: 'mauro-dal-bo', name: 'Mauro Dal Bo' },
	{ id: 'romanaKendelic', slug: 'romana-kendelic', name: 'Romana Kendelic' },
	{ id: 'billyNorrby', slug: 'billy-norrby', name: 'Billy Norrby' },
	{ id: 'carlosPalmaCruchaga', slug: 'carlos-palma-cruchaga', name: 'Carlos Palma Cruchaga' },
	{
		id: 'rafalHrynkiewicz',
		slug: 'rafal-hrynkiewicz',
		name: 'Rafal Hrynkiewicz',
		credits: ['Rafal Hrynkiewicz', 'Rafał Hrynkiewicz']
	},
	{ id: 'ilichHenriquez', slug: 'ilich-henriquez', name: 'Ilich Henriquez' }
];

/** The Revised Core Set's First Aid (3) has the new art of its First Aid, but the data has the credit of
 *  the printing it repeats. */
const CREDIT_FIXES: Readonly<Record<CardCode, string>> = { '01683': 'Mauro Dal Bo' };

/** Who a printing credits. */
export const creditOf = (printing: Card): string | undefined =>
	CREDIT_FIXES[printing.code] ?? printing.illustrator?.trim();

/** The printing that is the illustrator's, the earliest listed when several are. */
export function printingBy(illustrator: Illustrator, printings: Card[]): Card | undefined {
	const credits = illustrator.credits ?? [illustrator.name];
	return printings.find((p) => {
		const credit = creditOf(p);
		return credit !== undefined && credits.includes(credit);
	});
}
