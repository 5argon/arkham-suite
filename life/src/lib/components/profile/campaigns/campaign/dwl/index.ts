import { DWL_RANDOM_WEAKNESS_SCENARIOS, type CampaignDwl } from '$lib/campaign/campaigns/dwl';
import { pageProducts } from '$lib/components/profile/_framework/tracked-chapter';
import { campaignRenderers, widget } from '$lib/components/profile/_framework/widget-renderer';
import RandomWeaknessesGrid from '../RandomWeaknessesGrid.svelte';
import DwlAscendingHill from './DwlAscendingHill.svelte';
import DwlEssex from './DwlEssex.svelte';
import DwlFinale from './DwlFinale.svelte';
import DwlMiskatonicMuseum from './DwlMiskatonicMuseum.svelte';
import DwlMissingPersons from './DwlMissingPersons.svelte';
import DwlOpener from './DwlOpener.svelte';
import DwlSacrifices from './DwlSacrifices.svelte';
import DwlUndimensioned from './DwlUndimensioned.svelte';

export default {
	...campaignRenderers('dwl', {
		dwlExtracurricular: DwlOpener,
		dwlHouseAlwaysWins: DwlOpener,
		dwlMissingPersons: DwlMissingPersons,
		dwlMiskatonic: DwlMiskatonicMuseum,
		dwlEssex: DwlEssex,
		dwlSacrifices: DwlSacrifices,
		dwlUndimensioned: DwlUndimensioned,
		dwlAscendingHill: DwlAscendingHill,
		dwlFinale: DwlFinale
	}),
	// Its squares are the basic weaknesses of the profile's tracked products.
	dwlRandomWeaknesses: widget(RandomWeaknessesGrid, (c) => ({
		draws: (c.blob as CampaignDwl | null)?.randomWeaknesses,
		family: 'dwl',
		scenarios: DWL_RANDOM_WEAKNESS_SCENARIOS,
		products: pageProducts(c)
	}))
};
