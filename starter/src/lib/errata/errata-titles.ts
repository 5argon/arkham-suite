import { type Card, CardType, Product } from '@5argon/arkham-kohaku';

import { getAllCards } from '$lib/card-data';

import type { Citation, ErrataPatch, ErratumCard, GuideErrata } from './errata';

const cardByCode = new Map(getAllCards().map((card) => [card.code, card]));

export function erratumCard({ code }: ErratumCard): Card {
	const card = cardByCode.get(code);
	if (card === undefined) throw new Error(`Unknown card in the errata: ${code}`);
	return card;
}

export interface ErrataTitle {
	name: string;
	product: Product;
	numbers: string[];
}

/**
 * The cards by name, each with its numbers, like Historical Society 130 & 132.
 */
export function errataTitles(cards: readonly ErratumCard[]): ErrataTitle[] {
	const titles: ErrataTitle[] = [];
	for (const on of cards) {
		const card = erratumCard(on);
		const name = (on.name ?? card.name).replaceAll("'", '’');
		const number = on.number ?? `${card.position}${/[a-z]$/.exec(card.code)?.[0] ?? ''}`;
		const same = titles.find((title) => title.name === name && title.product === card.product);
		if (same === undefined) titles.push({ name, product: card.product, numbers: [number] });
		else if (!same.numbers.includes(number)) same.numbers.push(number);
	}
	return titles;
}

/**
 * `178–181` for three or more in a row, otherwise `27a, 27b & 28a`.
 */
export function numbersText(numbers: readonly string[]): string {
	const inRow = numbers.every((number, i) => Number(number) === Number(numbers[0]) + i);
	if (inRow && numbers.length >= 3) return `${numbers[0]}–${numbers.at(-1)}`;
	return new Intl.ListFormat('en').format(numbers).replace(/,? and /, ' & ');
}

/**
 * `v2.5` of the FAQ, which older cards show, or `Grimoire v1.2`.
 */
export function citationLabel(citation: Citation): string {
	const [source, version] = citation.split('-');
	return source === 'faq' ? `v${version}` : `Grimoire v${version}`;
}

export interface PatchedPicture {
	url: string;
	card: ErratumCard;
}

/**
 * The pictures of the sides it corrects, each one once. arkham.build has the back of a card under its code
 * and a b.
 */
export function patchedPictures(patch: ErrataPatch): PatchedPicture[] {
	const pictures = new Map<string, PatchedPicture>();
	for (const card of patch.errata.flatMap(({ cards }) => cards)) {
		const url = `https://assets.arkham.build/optimized/${card.code}${card.back ? 'b' : ''}.avif`;
		if (!pictures.has(url)) pictures.set(url, { url, card });
	}
	return [...pictures.values()];
}

/**
 * Whether the front of a patch is laid out on its side, to match the card that lies on it.
 */
export function isWide(patch: ErrataPatch): boolean {
	return patch.patches === CardType.Act || patch.patches === CardType.Agenda;
}

const order = (citation: Citation) => {
	const [source, version] = citation.split('-');
	return (source === 'grimoire' ? 1000 : 0) + Number(version);
};

export function byNewest(a: Citation, b: Citation): number {
	return order(b) - order(a);
}

export function newest(errata: readonly { citation: Citation }[]): Citation {
	return errata.map((erratum) => erratum.citation).sort(byNewest)[0];
}

function fileName(citation: Citation, product: Product, name: string): string {
	const [source, version] = citation.split('-');
	const release = `${source === 'grimoire' ? 'G' : ''}${version.replace('.', '')}`;
	const set =
		product === Product.EdgeOfTheEarthCampaignExpansion
			? 'eote'
			: product.replace(/(?<=...)c$/, '');
	return `${release}-${set.toUpperCase()}-${name.replaceAll('…', '...').replaceAll('’', "'")}`;
}

/**
 * The version that corrected it, the product, and the first card it's about, without which side of an
 * act or agenda.
 */
export function patchFileName({ errata }: ErrataPatch): string {
	const [{ name, product }] = errataTitles(errata[0].cards);
	return fileName(newest(errata), product, name.replace(/^.*—/, ''));
}

export function guideFileName({ product, errata }: GuideErrata): string {
	return fileName(newest(errata), product, 'Campaign Guide Errata');
}
