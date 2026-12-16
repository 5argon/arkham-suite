<!-- @component Every Ultimatum, Boon or Refraction a record can pick, each with its card image and rule text, filtered by a fuzzy search of name and text and by the mode they are only for, and added or removed in place. -->
<script lang="ts">
	import {
		Button,
		FaIconType,
		Modal,
		RadioButtons,
		TextBox,
		UltimatumBoonItem,
		fuzzySearch
	} from '@5argon/arkham-life-ui';
	import type { Boon, Refraction, Ultimatum } from '@5argon/arkham-kohaku';
	import * as m from '$lib/paraglide/messages.js';
	import {
		ultimatumBoonImagePath,
		type UltimatumBoonOption
	} from '$lib/campaign/records/ultimatums-boons';

	let {
		isOpen,
		title,
		options,
		picked,
		onToggle,
		onClose
	}: {
		isOpen: boolean;
		title: string;
		/** In the order they are listed. */
		options: UltimatumBoonOption[];
		picked: readonly string[];
		onToggle: (id: string) => void;
		onClose: () => void;
	} = $props();

	let query = $state('');
	/** Names forgive a typo; the longer rule text is matched more strictly. Name matches first. */
	const searched = $derived([
		...new Set([
			...fuzzySearch(options, ['name'], query, 0.3),
			...fuzzySearch(options, ['text'], query, 0.2)
		])
	]);

	type ModeFilter = 'all' | 'campaign' | 'epic';
	let mode = $state<ModeFilter>('all');
	/** All, and each mode some of them are only for. */
	const modeChoices = $derived<{ value: ModeFilter; label: string }[]>([
		{ value: 'all', label: m.archive_filter_all() },
		...(options.some((o) => o.campaignModeOnly)
			? [{ value: 'campaign' as const, label: m.archive_campaign_mode_only() }]
			: []),
		...(options.some((o) => o.epicCampaignModeOnly)
			? [{ value: 'epic' as const, label: m.archive_epic_campaign_mode_only() }]
			: [])
	]);
	const shown = $derived(
		searched.filter((o) =>
			mode === 'campaign' ? o.campaignModeOnly : mode === 'epic' ? o.epicCampaignModeOnly : true
		)
	);

	/** Opened again, it starts with every one listed. */
	function close() {
		query = '';
		mode = 'all';
		onClose();
	}
</script>

<Modal {isOpen} onClose={close} {title} maxWidth="lg">
	<div class="px-2 pb-2">
		<TextBox bind:value={query} placeholder={m.archive_filter_by_name_or_text()} />
		{#if modeChoices.length > 1}
			<RadioButtons
				label={m.archive_filter_mode()}
				selectedValue={mode}
				onChange={(next) => (mode = next)}
				choices={modeChoices}
			/>
		{/if}
	</div>
	{#if shown.length === 0}
		<p class="text-primary-500 px-2 py-3 text-sm">{m.archive_filter_no_match()}</p>
	{/if}
	<ul class="divide-primary-200 dark:divide-primary-700 divide-y">
		{#each shown as option (option.id)}
			{@const on = picked.includes(option.id)}
			<!-- On a phone the button goes under the card, leaving the name the whole width. -->
			<li
				class={[
					'flex flex-col gap-2 px-2 py-3 sm:flex-row sm:items-start sm:gap-3',
					on && 'bg-secondary-500/10'
				]}
			>
				<div class="min-w-0 flex-1">
					<UltimatumBoonItem
						item={option.id as Ultimatum | Boon | Refraction}
						imageSrc={ultimatumBoonImagePath(option.id)}
						showText
					/>
				</div>
				<div class="shrink-0">
					<Button
						label={on ? m.archive_ultimatum_boon_remove() : m.archive_ultimatum_boon_add()}
						icon={on ? FaIconType.Delete : FaIconType.Add}
						onClick={() => onToggle(option.id)}
					/>
				</div>
			</li>
		{/each}
	</ul>
</Modal>
