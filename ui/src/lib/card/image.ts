import type { Card } from '@5argon/arkham-kohaku';
import { PUBLIC_CARD_CDN_URL } from '$app/env/public';

const cardImagePath = PUBLIC_CARD_CDN_URL ?? '/image/card';

export type CardImageType = 'full' | 'full-small' | 'square' | 'square-small' | 'strip';

function imagePath(code: string, imageType: CardImageType): string {
	const folder = imageType === 'full' || imageType === 'full-small' ? `${imageType}/en` : imageType;
	return `${cardImagePath}/${folder}/${code}.avif`;
}

/** The address of a card's front image. */
export function getCardImagePath(cardCode: string, imageType: CardImageType): string {
	return imagePath(cardCode, imageType);
}

/** The address of a card's back image, for a card that has its own. */
export function getCardBackImagePath(card: Card, imageType: CardImageType): string | undefined {
	return card.backImageCode ? imagePath(card.backImageCode, imageType) : undefined;
}
