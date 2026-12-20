import { defineEnvVars } from '@sveltejs/kit/env';

/** "true" or "false"; unset or empty gives `fallback`. Anything else stops the build. */
const flag = (fallback: boolean) => (value: string | undefined) => {
	if (value === undefined || value === '') return fallback;
	if (value === 'true') return true;
	if (value === 'false') return false;
	throw new Error(`expected "true" or "false", got "${value}"`);
};

export const variables = defineEnvVars({
	PUBLIC_CARD_CDN_URL: {
		public: true,
		static: true,
		description: 'Base URL of the card image CDN.'
	},
	PUBLIC_GOOGLE_API_KEY: {
		public: true,
		static: true,
		schema: (value) => value || undefined,
		description:
			'Google Cloud API key for the Drive API, restricted to the site by referrer. Downloads a profile hosted on Google Drive; without it Drive links do not open.'
	},
	PUBLIC_PLAYER_CARDS_ONLY: {
		public: true,
		static: true,
		schema: flag(true),
		description:
			'"true" (the default) builds the player-cards-only release: campaigns and standalones are hidden or shown greyed out as coming soon. "false" turns them on. The deploy script sets it.'
	},
	PUBLIC_CARD_TAG_SEARCH: {
		public: true,
		static: true,
		schema: flag(false),
		description:
			'"true" gives a widget whose cards a card-tag query finds a search on arkham-starter.com. "false" (the default) leaves those searches out while the tags are not public; searches without tags stay. The deploy script sets it.'
	},
	PUBLIC_MAJOR_LEAGUE_ARKHAM: {
		public: true,
		static: true,
		schema: flag(false),
		description:
			'"true" turns on Major League Arkham: recording its rounds, its season pages and setting, and its guide page. "false" (the default) hides every part of it, and its rounds are ordinary standalones. The deploy script sets it.'
	},
	PUBLIC_WIDGET_EDITING: {
		public: true,
		static: true,
		schema: flag(false),
		description:
			'"true" lets users customize widget layouts. "false" (the default) gives every page its default layout with no way to change it. The deploy script sets it.'
	}
});
