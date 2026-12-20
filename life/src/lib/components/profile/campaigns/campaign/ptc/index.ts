import { pageProducts } from '$lib/components/profile/_framework/tracked-chapter';
import { campaignRenderers, widget } from '$lib/components/profile/_framework/widget-renderer';
import { RANDOM_WEAKNESS_SCENARIOS, type CampaignPtc } from '$lib/campaign/campaigns/ptc';
import PtcBlackStarsRise from './PtcBlackStarsRise.svelte';
import PtcChaosTokens from './PtcChaosTokens.svelte';
import PtcCurtainCall from './PtcCurtainCall.svelte';
import PtcDimCarcosa from './PtcDimCarcosa.svelte';
import PtcDoubtConviction from './PtcDoubtConviction.svelte';
import PtcEchoes from './PtcEchoes.svelte';
import PtcLastKing from './PtcLastKing.svelte';
import PtcLostSoul from './PtcLostSoul.svelte';
import PtcPallidMask from './PtcPallidMask.svelte';
import PtcPhantom from './PtcPhantom.svelte';
import RandomWeaknessesGrid from '../RandomWeaknessesGrid.svelte';
import PtcStranger from './PtcStranger.svelte';
import PtcUnspeakableOath from './PtcUnspeakableOath.svelte';
import PtcVips from './PtcVips.svelte';

export default {
	...campaignRenderers('ptc', {
		ptcDoubtConviction: PtcDoubtConviction,
		ptcVips: PtcVips,
		ptcStranger: PtcStranger,
		ptcChaosTokens: PtcChaosTokens,
		ptcCurtainCall: PtcCurtainCall,
		ptcLastKing: PtcLastKing,
		ptcEchoes: PtcEchoes,
		ptcUnspeakableOath: PtcUnspeakableOath,
		ptcLostSoul: PtcLostSoul,
		ptcPhantom: PtcPhantom,
		ptcPallidMask: PtcPallidMask,
		ptcBlackStarsRise: PtcBlackStarsRise,
		ptcDimCarcosa: PtcDimCarcosa
	}),
	// Its squares are the basic weaknesses of the profile's tracked products.
	ptcRandomWeaknesses: widget(RandomWeaknessesGrid, (c) => ({
		draws: (c.blob as CampaignPtc | null)?.randomWeaknesses,
		family: 'ptc',
		scenarios: RANDOM_WEAKNESS_SCENARIOS,
		products: pageProducts(c)
	}))
};
