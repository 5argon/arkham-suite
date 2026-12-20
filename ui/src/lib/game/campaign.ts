import { Campaign, Product, strings } from '@5argon/arkham-kohaku';

export function productImageUrl(product: Product): string {
	return `/image/product/${product}.webp`;
}

export function campaignBoxImageUrl(campaign: Campaign): string {
	const abbreviation = strings.campaignAbbreviation(campaign);
	return `/image/expansion/campaign/${abbreviation}.webp`;
}
