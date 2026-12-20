import { createReadStream, existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { svelte } from '@sveltejs/vite-plugin-svelte';

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));

const fontFolders = [join(homedir(), 'Library/Fonts'), '/Library/Fonts'];

/**
 * Hands out the fonts of this computer at `/installed-font/`, by the start of their file name. Safari
 * doesn't let a page use a font that isn't part of macOS, even one that's installed.
 * @type {import('vite').Plugin}
 */
const installedFonts = {
	name: 'installed-fonts',
	configureServer(server) {
		server.middlewares.use('/installed-font/', (request, response) => {
			const wanted = `${decodeURIComponent(request.url.slice(1))}.`.toLowerCase();
			const file = fontFolders
				.filter((folder) => existsSync(folder))
				.flatMap((folder) => readdirSync(folder).map((name) => join(folder, name)))
				.find((name) => /[^/]+$/.exec(name)[0].toLowerCase().startsWith(wanted));
			if (file === undefined) {
				response.statusCode = 404;
				response.end();
			} else createReadStream(file).pipe(response);
		});
	}
};

/**
 * The errata cards on a page of their own, apart from the site.
 * @type {import('vite').UserConfig}
 */
export default {
	root: path('.'),
	publicDir: path('../../static'),
	cacheDir: path('../../node_modules/.vite-errata'),
	plugins: [svelte({ configFile: false }), installedFonts],
	resolve: { alias: { $lib: path('../../src/lib') } },
	server: { fs: { allow: [path('../../..')] } }
};
