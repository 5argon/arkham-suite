/**
 * Where the site has the picture of a side, under `static`.
 */
export function webPicturePath(file: string, side: 'A' | 'B'): string {
	const name = `${file}-${side}`.toLowerCase().replaceAll("'", '');
	return `/image/custom/errata/card/${name.replace(/[^a-z0-9]+/g, '-')}.webp`;
}
