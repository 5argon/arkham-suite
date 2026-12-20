import { chromium, type Browser, type Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Takes pictures of a campaign's setup reference cards from the dev server, into
 * screenshots/{campaignCode}.
 *
 * Usage: yarn render:setup-reference-card dwl
 */

const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';
const OUTPUT_DIR = process.env.OUTPUT_DIR || './screenshots';
const DEVICE_SCALE_FACTOR = 2;

interface ScriptOptions {
	campaignCode: string;
	baseUrl: string;
	outputDir: string;
}

async function screenshotSetupCards(options: ScriptOptions): Promise<void> {
	const { campaignCode, baseUrl, outputDir } = options;

	console.log(`🎮 Starting screenshot automation for campaign: ${campaignCode}`);
	console.log(`📍 Target URL: ${baseUrl}/campaign/${campaignCode}`);

	const campaignOutputDir = path.join(outputDir, campaignCode);
	if (!fs.existsSync(campaignOutputDir)) {
		fs.mkdirSync(campaignOutputDir, { recursive: true });
	}

	let browser: Browser | null = null;
	let page: Page | null = null;

	try {
		console.log('🌐 Launching browser...');
		browser = await chromium.launch({
			headless: true
		});

		const context = await browser.newContext({
			viewport: { width: 1280, height: 1024 },
			deviceScaleFactor: DEVICE_SCALE_FACTOR,
			colorScheme: 'light'
		});

		page = await context.newPage();

		const url = `${baseUrl}/campaign/${campaignCode}`;
		console.log(`📄 Navigating to ${url}...`);
		await page.goto(url, { waitUntil: 'networkidle' });

		console.log('🔘 Clicking on Scenarios tab...');
		const scenariosTab = page.locator('button[role="radio"]').nth(1);
		await scenariosTab.waitFor({ state: 'visible', timeout: 10000 });
		await scenariosTab.click();

		console.log('⏳ Waiting for setup reference card to load...');
		await page.waitForSelector('.setup-reference-card', { timeout: 10000 });

		const dropdown = page.locator('select[name="scenarios"]').first();
		if (!(await dropdown.count())) {
			throw new Error('Scenario dropdown not found on page');
		}

		const options = await dropdown.locator('option').all();
		const scenarioCount = options.length;
		console.log(`📚 Found ${scenarioCount} scenarios`);

		for (let i = 0; i < scenarioCount; i++) {
			console.log(`📸 Capturing scenario ${i + 1}/${scenarioCount}...`);

			await dropdown.selectOption({ index: i });

			// Wait for card to update (wait for any re-render to complete)
			await page.waitForTimeout(500);

			const frontCard = page.locator('.setup-reference-card').first();
			await frontCard.waitFor({ state: 'visible' });

			const frontFilename = `scenario-${i}-a.png`;
			const frontFilepath = path.join(campaignOutputDir, frontFilename);

			await frontCard.screenshot({
				path: frontFilepath,
				type: 'png'
			});

			console.log(`  ✅ Saved front: ${frontFilepath}`);

			const backCard = page.locator('.setup-reference-card-back');
			const backCardCount = await backCard.count();

			if (backCardCount > 0) {
				await backCard.waitFor({ state: 'visible' });

				const backFilename = `scenario-${i}-b.png`;
				const backFilepath = path.join(campaignOutputDir, backFilename);

				await backCard.screenshot({
					path: backFilepath,
					type: 'png'
				});

				console.log(`  ✅ Saved back: ${backFilepath}`);
			}
		}

		console.log(`\n🎉 Successfully captured ${scenarioCount} screenshots!`);
		console.log(`📁 Output directory: ${campaignOutputDir}`);
	} catch (error) {
		console.error('❌ Error during screenshot automation:', error);
		throw error;
	} finally {
		if (page) await page.close();
		if (browser) await browser.close();
	}
}

async function main() {
	const args = process.argv.slice(2);

	if (args.length === 0 || args[0] === '--help' || args[0] === '-h') {
		console.log(`
Usage: yarn render:setup-reference-card <campaign-code> [options]

Arguments:
  campaign-code    Campaign code (e.g., dwl, ptc, tfa)

Environment Variables:
  BASE_URL         Base URL for the dev server (default: http://localhost:5173)
  OUTPUT_DIR       Output directory for screenshots (default: ./screenshots)

Examples:
  yarn render:setup-reference-card dwl
  BASE_URL=http://localhost:3000 yarn render:setup-reference-card ptc
  OUTPUT_DIR=./output yarn render:setup-reference-card tcu
		`);
		process.exit(args.length === 0 ? 1 : 0);
	}

	const campaignCode = args[0];

	await screenshotSetupCards({
		campaignCode,
		baseUrl: BASE_URL,
		outputDir: OUTPUT_DIR
	});
}

main().catch((error) => {
	console.error('Fatal error:', error);
	process.exit(1);
});
