import { browser } from '$app/env';

import { getFromStorage, removeFromStorage, saveToStorage, STORAGE_KEYS } from '$lib/storage';

export const STARTER_TEAM_MAX = 4;

/**
 * Element id of the "Your Team" strip, for jumping to it.
 */
export const STARTER_TEAM_ANCHOR = 'your-team';

/**
 * One starter deck in the cart, addressed the way the pages are.
 */
export interface StarterTeamMember {
	author: string;
	series: string;
	slug: string;
}

interface StoredTeam {
	members: StarterTeamMember[];
}

function sameMember(a: StarterTeamMember, b: StarterTeamMember): boolean {
	return a.author === b.author && a.series === b.series && a.slug === b.slug;
}

/**
 * The persistent "shopping cart" of starter decks, kept in this browser and
 * shared by every /starter page. Mutations persist immediately.
 */
export class StarterTeamCart {
	members = $state<StarterTeamMember[]>([]);
	/**
	 * The deck added most recently in this visit, so the team strip can point
	 * it out. Not saved.
	 */
	lastAdded = $state<StarterTeamMember | null>(null);

	constructor() {
		if (!browser) return;
		const stored = getFromStorage<StoredTeam | null>(STORAGE_KEYS.STARTER_TEAM, null);
		if (stored !== null && Array.isArray(stored.members)) {
			this.members = stored.members.slice(0, STARTER_TEAM_MAX);
		}
	}

	get isFull(): boolean {
		return this.members.length >= STARTER_TEAM_MAX;
	}

	has(member: StarterTeamMember): boolean {
		return this.members.some((m) => sameMember(m, member));
	}

	/**
	 * Whether another deck in the team already plays this investigator (a
	 * team cannot field the same investigator twice).
	 */
	hasInvestigator(
		code: string,
		resolve: (member: StarterTeamMember) => string | undefined
	): boolean {
		return this.members.some((m) => resolve(m) === code);
	}

	add(member: StarterTeamMember): void {
		if (this.isFull || this.has(member)) return;
		this.members = [...this.members, member];
		this.lastAdded = member;
		this.persist();
	}

	isLastAdded(member: StarterTeamMember): boolean {
		return this.lastAdded !== null && sameMember(this.lastAdded, member);
	}

	remove(member: StarterTeamMember): void {
		this.members = this.members.filter((m) => !sameMember(m, member));
		if (this.isLastAdded(member)) this.lastAdded = null;
		this.persist();
	}

	clear(): void {
		this.members = [];
		this.lastAdded = null;
		this.persist();
	}

	private persist(): void {
		if (!browser) return;
		if (this.members.length === 0) {
			removeFromStorage(STORAGE_KEYS.STARTER_TEAM);
			return;
		}
		const stored: StoredTeam = { members: $state.snapshot(this.members) };
		saveToStorage(STORAGE_KEYS.STARTER_TEAM, stored);
	}
}

export const starterTeam = new StarterTeamCart();
