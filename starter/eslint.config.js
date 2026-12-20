import prettier from 'eslint-config-prettier';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';
import { includeIgnoreFile } from '@eslint/compat';
import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import ts from 'typescript-eslint';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const gitignorePath = fileURLToPath(new URL('./.gitignore', import.meta.url));

export default defineConfig(
	includeIgnoreFile(gitignorePath),
	// Generated: Paraglide output, card data, protobuf code, static assets. Deno checks its own scripts.
	{
		ignores: [
			'src/lib/paraglide/',
			'src/lib/data/',
			'src/lib/server/data/',
			'src/lib/proto/generated/',
			'deno/',
			'static/',
			'project.inlang/'
		]
	},
	js.configs.recommended,
	...ts.configs.recommended,
	...svelte.configs.recommended,
	prettier,
	...svelte.configs.prettier,
	{
		languageOptions: {
			globals: { ...globals.browser, ...globals.node },
			parserOptions: {
				projectService: true,
				// The same for every file: typescript-eslint loads the project again when it changes.
				extraFileExtensions: ['.svelte'],
				tsconfigRootDir: __dirname,
				allowDefaultProject: ['*.js', '*.mjs']
			}
		},
		rules: {
			'no-undef': 'off',
			'@typescript-eslint/no-explicit-any': 'warn',
			'@typescript-eslint/no-unused-vars': [
				'warn',
				{ argsIgnorePattern: '^_', varsIgnorePattern: '^_', destructuredArrayIgnorePattern: '^_' }
			],
			'no-case-declarations': 'off',
			'no-useless-escape': 'off',
			// The site is served from the domain root, so links are plain paths.
			'svelte/no-navigation-without-resolve': 'off',
			// State holds plain Sets and Maps that are copied and assigned whole, which Svelte tracks.
			'svelte/prefer-svelte-reactivity': 'off'
		}
	},
	{
		files: ['**/*.svelte', '**/*.svelte.ts', '**/*.svelte.js'],
		languageOptions: {
			parserOptions: {
				projectService: true,
				extraFileExtensions: ['.svelte'],
				parser: ts.parser,
				tsconfigRootDir: __dirname,
				allowDefaultProject: ['*.svelte']
			}
		}
	},
	{
		// These render the suite's own campaign texts.
		files: ['src/lib/design/pages/tool/campaign/*.svelte'],
		rules: { 'svelte/no-at-html-tags': 'off' }
	},
	{
		// Configs, scripts and end-to-end tests sit outside the tsconfig project.
		files: ['*.js', '*.mjs', '*.ts', 'scripts/**', 'e2e/**', 'tests/**'],
		languageOptions: { parserOptions: { projectService: false } }
	}
);
