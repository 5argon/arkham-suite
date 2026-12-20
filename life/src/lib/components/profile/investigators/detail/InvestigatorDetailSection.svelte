<!-- @component One investigator's page, from the name in the URL. -->
<script lang="ts">
	import { page } from '$app/state';
	import { investigatorName } from '$lib/campaign/decks/card-identity';
	import { investigatorRows } from '$lib/campaign/profile/profile-widgets';
	import { resolveInvestigatorSlug } from '$lib/campaign/profile/profile-slugs';
	import ProfileWidgets from '$lib/components/profile/_framework/ProfileWidgets.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import InvestigatorsPane from '../InvestigatorsPane.svelte';

	const card = $derived(resolveInvestigatorSlug(page.params.investigator ?? ''));
</script>

<InvestigatorsPane
	title={m.investigators_detail_title({
		name: card ? investigatorName(card.code) : m.investigators_detail_fallback_name()
	})}
	investigator={card?.code ?? null}
	unknown={card ? null : m.investigators_detail_unknown()}
>
	{#snippet children(data)}
		<ProfileWidgets
			rows={[
				...data.settings.pageLayouts.investigatorDetail,
				...(card ? investigatorRows(card.code) : [])
			]}
			payload={data}
			investigator={card?.code ?? null}
		/>
	{/snippet}
</InvestigatorsPane>
