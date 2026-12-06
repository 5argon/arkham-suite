import { defineEnvVars } from '@sveltejs/kit/env';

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
	}
});
