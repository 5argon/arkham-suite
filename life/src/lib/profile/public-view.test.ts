import { describe, expect, it } from 'vitest';
import { isPublicView } from './public-view';

describe('public view', () => {
	it("is someone else's profile, not your own nor the app", () => {
		const route = (id: string | null, scope?: string) => ({ id, params: { scope } });
		expect(isPublicView(route('/p/[scope=profileScope]/[handle]', 'external'))).toBe(true);
		expect(
			isPublicView(
				route(
					'/p/[scope=profileScope]/[handle]/investigators/[investigator=investigatorSlug]',
					'external'
				)
			)
		).toBe(true);
		expect(isPublicView(route('/p/[scope=profileScope]/[handle]', 'gd'))).toBe(true);
		expect(isPublicView(route('/p/[scope=profileScope]/[handle]', 'dr'))).toBe(true);
		expect(isPublicView(route('/p/[scope=profileScope]/[handle]', 'private'))).toBe(false);
		expect(isPublicView(route('/p/view'))).toBe(false);
		expect(isPublicView(route('/settings'))).toBe(false);
		expect(isPublicView(route(null))).toBe(false);
	});
});
