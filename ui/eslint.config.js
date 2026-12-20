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
	// Generated: Paraglide output.
	{ ignores: ['src/lib/paraglide/', 'static/', 'project.inlang/'] },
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
			// The sites are served from the domain root, so links are plain paths.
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
		// It renders the string package's own texts.
		files: ['src/lib/game/ArkhamRuleText.svelte'],
		rules: { 'svelte/no-at-html-tags': 'off' }
	},
	{
		// Configs, scripts and end-to-end tests sit outside the tsconfig project.
		files: ['*.js', '*.mjs', '*.ts'],
		languageOptions: { parserOptions: { projectService: false } }
	}
);
