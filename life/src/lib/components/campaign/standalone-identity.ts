/** A standalone scenario's art and palette, for drawing it like a campaign. */
import { standaloneProduct } from '$lib/campaign/standalones/standalone-product';
import { campaignArtUrl, campaignPaletteStyle, paletteStyle } from './campaign-identity';

/** Scenarios with their own art in `static/image/expansion/standalone/<scenario>.webp`, where the
 *  product image doesn't stand for them: a pack's box art, the art of one of a pack's two scenarios,
 *  or a challenge scenario's key art. */
const OWN_ART: ReadonlySet<string> = new Set([
	'machinations_through_time',
	'murder_at_the_excelsior_hotel',
	'the_nights_usurper',
	'blob_that_ate_everything_else',
	'curse_of_the_rougarou',
	'fortune_and_folly_part_1',
	'relics_of_the_past',
	'laid_to_rest',
	'enthralling_encore',
	'red_tide_rising',
	'by_the_book',
	'bad_blood',
	'read_or_die',
	'all_or_nothing',
	'where_theres_smoke_theres_fire'
]);

export function standaloneArtUrl(catalogue: string, scenario: string): string {
	if (catalogue !== 'side') return campaignArtUrl(catalogue);
	if (OWN_ART.has(scenario)) return `/image/expansion/standalone/${scenario}.webp`;
	return `/image/product/${standaloneProduct(catalogue, scenario)}.webp`;
}

/** The palette variables of `campaignPaletteStyle`, from the scenario's product. */
export function standalonePaletteStyle(catalogue: string, scenario: string): string | undefined {
	if (catalogue !== 'side') return campaignPaletteStyle(catalogue);
	const product = standaloneProduct(catalogue, scenario);
	return product ? paletteStyle(product) : undefined;
}
