import { type Product, productOrdering } from '@5argon/arkham-kohaku';

import { type Citation, errataPatches, guideErrata } from '$lib/errata/errata';
import {
	byNewest,
	errataTitles,
	guideFileName,
	isWide,
	newest,
	patchFileName
} from '$lib/errata/errata-titles';
import { webPicturePath } from '$lib/errata/web-picture';

export interface ErrataPatchCard {
	product: Product;
	/**
	 * The cards it patches. A campaign guide has none, or a name of its own.
	 */
	names: string[];
	isGuide: boolean;
	front: { path: string; wide: boolean };
	back: { path: string; wide: boolean };
}

export interface ErrataVersion {
	citation: Citation;
	cards: ErrataPatchCard[];
}

function sides(file: string, wideFront: boolean): Pick<ErrataPatchCard, 'front' | 'back'> {
	return {
		front: { path: webPicturePath(file, 'A'), wide: wideFront },
		back: { path: webPicturePath(file, 'B'), wide: true }
	};
}

/**
 * Every errata patch card by the version that added it, the newest first, and in the order of release
 * within one. A card with corrections of several versions is with its newest.
 */
export function errataVersions(): ErrataVersion[] {
	const cards = [
		...errataPatches.map((patch) => {
			const titles = errataTitles(patch.errata.flatMap((erratum) => erratum.cards));
			return {
				citation: newest(patch.errata),
				product: titles[0].product,
				names: titles.map(({ name }) => name),
				isGuide: false,
				...sides(patchFileName(patch), isWide(patch))
			};
		}),
		...guideErrata.map((guide) => ({
			citation: newest(guide.errata),
			product: guide.product,
			names: guide.name === undefined ? [] : [guide.name],
			isGuide: true,
			...sides(guideFileName(guide), true)
		}))
	].sort((a, b) => productOrdering.indexOf(a.product) - productOrdering.indexOf(b.product));
	const citations = [...new Set(cards.map(({ citation }) => citation))].sort(byNewest);
	return citations.map((citation) => ({
		citation,
		cards: cards.filter((card) => card.citation === citation)
	}));
}
