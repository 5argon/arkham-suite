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
	PUBLIC_TAG_EXPLORER: {
		public: true,
		static: true,
		schema: flag(false),
		description:
			'"true" shows the Tag Explorer on the home page. "false" (the default) leaves it reachable by its URL only, while its tag texts are not reviewed.'
	}
});
