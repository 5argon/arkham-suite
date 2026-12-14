/** Pages are never kept by the browser: each names the script files of the deploy it came from, and a
 *  deploy removes the older ones, so a kept page could no longer start. The script files themselves
 *  are named by their content and kept for good. */
import type { Handle } from '@sveltejs/kit/hooks';

export const handle: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);
	if (
		!response.headers.has('cache-control') &&
		response.headers.get('content-type')?.startsWith('text/html')
	)
		response.headers.set('cache-control', 'no-cache');
	return response;
};
