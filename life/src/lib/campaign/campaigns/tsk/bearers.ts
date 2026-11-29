import * as m from '$lib/paraglide/messages.js';

/** A non-investigator Scarlet Key bearer. A Key they hold is not the cell's. */
export interface ScarletKeyBearer {
	/** The code stored as the bearer value. */
	code: string;
	name: string;
	/** The editor dropdown's optgroup. */
	group: string;
}

const coterie = (code: string, name: string): ScarletKeyBearer => ({
	code,
	name,
	get group() {
		return m.campaign_tsk_bearer_group_coterie();
	}
});

/** The eleven Red Coterie members, plus Abarran, who bears The Wellspring of Fortune when the
 *  players lose the Fortune and Folly standalone. */
export const SCARLET_KEY_NPC_BEARERS: ScarletKeyBearer[] = [
	coterie('ztsk_rgm', 'The Red-Gloved Man'),
	coterie('ztsk_amaranth', 'Amaranth'),
	coterie('ztsk_knight', 'The Claret Knight'),
	coterie('ztsk_beast', 'The Beast in a Cowl of Crimson'),
	coterie('ztsk_chica', 'La Chica Roja'),
	coterie('ztsk_watcher', 'The Sanguine Watcher'),
	coterie('ztsk_thorne', 'Thorne'),
	coterie('ztsk_desi', 'Desiderio Delgado Álvarez'),
	coterie('ztsk_niang', 'Tzu San Niang'),
	coterie('ztsk_aliki', 'Aliki Zoni Uperetria'),
	coterie('ztsk_ece', 'Ece Şahin'),
	{
		code: '88034a',
		name: 'Abarran Arrigorriagakoa',
		get group() {
			return m.campaign_tsk_bearer_group_fortune_and_folly();
		}
	}
];

export const SCARLET_KEY_NPC_CODES = new Set(SCARLET_KEY_NPC_BEARERS.map((n) => n.code));
