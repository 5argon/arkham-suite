<!-- @component A highscore as the widget draws it, a button opening the log sheet of the campaign that set it when the profile has that sheet, else as it is. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { getProfileContext } from '../_framework/profile-context';

	let {
		campaignId,
		label,
		class: className = '',
		children
	}: {
		/** The campaign that set the highscore; null when unknown. */
		campaignId: string | null | undefined;
		/** What the button is, for a screen reader. */
		label: string;
		class?: string;
		children: Snippet;
	} = $props();

	const profile = getProfileContext();
	const campaign = $derived(
		campaignId && profile?.logSheet.has(campaignId)
			? (profile.payload?.campaigns.find((c) => c.id === campaignId) ?? null)
			: null
	);
</script>

{#if campaign}
	<button
		type="button"
		aria-label={label}
		class="cursor-pointer underline decoration-dotted underline-offset-4 hover:brightness-125 {className}"
		onclick={() => void profile.logSheet.open(campaign.id, campaign.campaignCode, campaign.title)}
		>{@render children()}</button
	>
{:else}
	<span class={className}>{@render children()}</span>
{/if}
