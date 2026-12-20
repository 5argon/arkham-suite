import { mkdirSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';

import { type BrowserContext, chromium, type Page } from '@playwright/test';
import sharp from 'sharp';
import { createServer } from 'vite';

import { webPicturePath } from '../../src/lib/errata/web-picture';

/**
 * Draws the errata patch cards of `src/lib/errata/errata.ts`, both sides of each:
 * - For print into `screenshots/errata`. All are 1628 x 2248 px and upright, 600 DPI with the bleed, so an
 *   act lies on its side.
 * - For the errata page into `static`, cut to the size of a card, the way it's read.
 *
 * Usage: yarn render:errata, or yarn render:errata "Barn" for the ones with that in their name.
 *
 * Arno Pro and Teutonic have to be installed. They aren't free, so they aren't in the repository.
 */
const wanted = process.argv[2]?.toLowerCase() ?? '';
const out = path.join(import.meta.dirname, '../../screenshots/errata');
const site = path.join(import.meta.dirname, '../../static');
/**
 * How many pages draw at once.
 */
const pageCount = 5;

async function openCards(context: BrowserContext, url: string): Promise<Page> {
	const page = await context.newPage();
	page.on('pageerror', (error) => {
		throw error;
	});
	await page.goto(url, { waitUntil: 'networkidle' });
	await page.waitForFunction(
		() =>
			document.querySelector('[data-file]') !== null &&
			document.querySelectorAll('[data-fitted]').length ===
				document.querySelectorAll('[data-file]').length &&
			document.querySelector('.icon-loading') === null &&
			[...document.images].every((image) => image.complete)
	);
	return page;
}

async function checkFonts(page: Page): Promise<void> {
	const missing = await page.evaluate(() =>
		[...document.fonts].filter((font) => font.status === 'error').map((font) => font.family)
	);
	if (missing.length > 0) {
		throw new Error(`Install these fonts first: ${[...new Set(missing)].join(', ')}`);
	}
}

async function checkPictures(page: Page): Promise<void> {
	const missing = await page.evaluate(() =>
		[...document.images].filter((image) => image.naturalWidth === 0).map((image) => image.src)
	);
	if (missing.length > 0) throw new Error(`No picture there: ${missing.join(', ')}`);
}

async function checkGuides(page: Page): Promise<void> {
	const tooLong = await page.evaluate(() =>
		[...document.querySelectorAll<HTMLElement>('[data-limit]')]
			.filter((words) => words.offsetHeight > Number(words.dataset.limit))
			.map((words) => words.closest<HTMLElement>('[data-file]')!.dataset.file)
	);
	if (tooLong.length > 0) throw new Error(`Too long for its two sides: ${tooLong.join(', ')}`);
}

const drawn = new Set<string>();

async function draw(page: Page, index: number): Promise<void> {
	const face = page.locator('[data-file]').nth(index);
	const [file, side, wide] = await face.evaluate((element: HTMLElement) => [
		element.dataset.file!,
		element.dataset.side!,
		element.dataset.wide!
	]);
	const shot = await face.screenshot();
	const webPicture = webPicturePath(file, side as 'A' | 'B');
	const [width, height] = wide === 'true' ? [1050, 750] : [750, 1050];
	await sharp(shot)
		.extract(
			wide === 'true'
				? { left: 74, top: 64, width: 2100, height: 1500 }
				: { left: 64, top: 74, width: 1500, height: 2100 }
		)
		.resize(width, height)
		.webp({ quality: 80 })
		.toFile(path.join(site, webPicture));
	drawn.add(path.basename(webPicture));

	const picture = sharp(shot);
	await (wide === 'true' ? picture.rotate(90) : picture)
		.withMetadata({ density: 600 })
		.png({ adaptiveFiltering: true })
		.toFile(path.join(out, `${file}-${side}.png`));
}

mkdirSync(out, { recursive: true });
const webFolder = path.dirname(path.join(site, webPicturePath('', 'A')));
mkdirSync(webFolder, { recursive: true });
const server = await createServer({
	configFile: path.join(import.meta.dirname, 'vite.config.js'),
	logLevel: 'error'
});
await server.listen();
const browser = await chromium.launch();
try {
	const url = `${server.resolvedUrls!.local[0]}?scale=1`;
	// Pages of one context load each picture of arkham.build once.
	const context = await browser.newContext({ deviceScaleFactor: 2 });
	const first = await openCards(context, url);
	await checkFonts(first);
	await checkPictures(first);
	await checkGuides(first);

	const files = await first
		.locator('[data-file]')
		.evaluateAll((faces: HTMLElement[]) => faces.map((face) => face.dataset.file!));
	const queue = files.flatMap((file, i) => (file.toLowerCase().includes(wanted) ? [i] : []));
	const count = queue.length;
	const others = Array.from({ length: Math.min(pageCount, count) - 1 }, () =>
		openCards(context, url)
	);
	await Promise.all(
		[first, ...(await Promise.all(others))].map(async (page) => {
			for (let index = queue.shift(); index !== undefined; index = queue.shift()) {
				await draw(page, index);
			}
		})
	);
	if (wanted === '') {
		for (const old of readdirSync(webFolder).filter((name) => !drawn.has(name))) {
			rmSync(path.join(webFolder, old));
		}
	}
	console.log(`${count} pictures in ${out}, and for the site in ${webFolder}`);
} finally {
	await browser.close();
	await server.close();
}
