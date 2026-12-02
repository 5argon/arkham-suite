<!-- @component One investigator's page, from the name in the URL. -->
<script lang="ts">
	import { page } from '$app/state';
	import { resolveInvestigatorSlug } from '$lib/campaign/profile/profile-slugs';
	import ProfileWidgets from '$lib/components/profile/_framework/ProfileWidgets.svelte';
	import { ProfilePane } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	const card = $derived(resolveInvestigatorSlug(page.params.investigator ?? ''));
</script>

<ProfilePane
	title={m.investigators_detail_title({
		name: card?.name ?? m.investigators_detail_fallback_name()
	})}
	needs="playerCards"
	unknown={card ? null : m.investigators_detail_unknown()}
>
	{#snippet children(data)}
		<ProfileWidgets
			rows={data.settings.panes.investigatorDetail}
			payload={data}
			investigator={card?.code ?? null}
		/>
	{/snippet}
</ProfilePane>
