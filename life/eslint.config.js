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
	// Generated: Paraglide output, card data, static assets.
	{ ignores: ['src/lib/paraglide/', 'src/lib/data/', 'static/', 'project.inlang/'] },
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
		// Configs, scripts and end-to-end tests sit outside the tsconfig project.
		files: ['*.js', '*.mjs', '*.ts', 'scripts/**', 'e2e/**'],
		languageOptions: { parserOptions: { projectService: false } }
	},
	{
		// Each {@html} here renders safeMarkup output or a Paraglide message given only numbers.
		files: [
			'src/lib/components/archive/edit/ExtraChoiceControl.svelte',
			'src/lib/components/archive/edit/achievements/AchievementRow.svelte',
			'src/lib/components/profile/_primitives/HoverTip.svelte',
			'src/lib/components/profile/_primitives/LitTileGrid.svelte',
			'src/lib/components/profile/campaigns/TraumaTallyView.svelte',
			'src/lib/components/profile/campaigns/campaign/ProfileAchievements.svelte',
			'src/lib/components/profile/campaigns/campaign/ResolutionCoverage.svelte',
			'src/lib/components/profile/decks/DeckIconsView.svelte',
			'src/lib/components/profile/investigators/InvestigatorSkillsView.svelte',
			'src/lib/components/profile/investigators/detail/InvestigatorHeaderView.svelte'
		],
		rules: { 'svelte/no-at-html-tags': 'off' }
	}
);
