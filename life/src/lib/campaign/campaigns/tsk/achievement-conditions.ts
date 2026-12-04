import * as m from '$lib/paraglide/messages.js';

/** The conditions of the two `lifeInfer` Trust achievements. */
export function tskTrustAchievementConditions(id: string): string[] {
	if (id === 'trust_everybody')
		return [
			m.campaign_tsk_trust_cond_won(),
			m.campaign_tsk_trust_cond_tablet4(),
			m.campaign_tsk_trust_cond_no_secrecy()
		];
	if (id === 'trust_nobody')
		return [
			m.campaign_tsk_trust_cond_won(),
			m.campaign_tsk_trust_cond_elder4(),
			m.campaign_tsk_trust_cond_no_trust()
		];
	return [];
}
