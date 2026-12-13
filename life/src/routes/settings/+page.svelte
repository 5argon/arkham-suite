<script lang="ts">
	import {
		BackButton,
		Button,
		FaIconType,
		MarginFull,
		PageLead,
		SectionSeparator,
		Tabs,
		getToastContext
	} from '@5argon/arkham-life-ui';
	import type { Snapshot } from '@sveltejs/kit';
	import * as m from '$lib/paraglide/messages.js';
	import { playerCardsOnly, widgetEditing } from '$lib/features';
	import { databaseStore } from '$lib/database/database.svelte';
	import { resolveProfileSettings } from '$lib/campaign/profile/profile-settings';
	import ProfileGlobalsEditor, {
		type SettingsTab
	} from '$lib/components/profile/_framework/ProfileGlobalsEditor.svelte';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import DatabaseGate from '$lib/components/DatabaseGate.svelte';

	const initialSettings = $derived(resolveProfileSettings(databaseStore.doc?.profileSettings));

	const TABS: { key: SettingsTab; label: string }[] = [
		{ key: 'profile', label: m.settings_tab_profile() },
		// Every setting on it is about campaigns, which a player-cards-only build doesn't have.
		...(playerCardsOnly ? [] : [{ key: 'campaigns' as const, label: m.settings_tab_campaigns() }]),
		{ key: 'cards', label: m.settings_tab_player_cards() },
		{ key: 'products', label: m.settings_tracked_products_title() }
	];
	let tab = $state<SettingsTab>('profile');
	const tabIndex = $derived(TABS.findIndex((t) => t.key === tab));

	export const snapshot: Snapshot<SettingsTab> = {
		capture: () => tab,
		restore: (value) => {
			if (TABS.some((t) => t.key === value)) tab = value;
		}
	};

	const toast = getToastContext();
	// Remounts the editor after a reset so its controls show the defaults.
	let editorNonce = $state(0);

	/** The reset waiting for a yes. */
	let pendingReset = $state<'pages' | 'all' | null>(null);

	function confirmReset() {
		const which = pendingReset;
		pendingReset = null;
		if (which === 'pages') resetCampaignPages();
		else if (which === 'all') resetEverything();
	}

	function resetCampaignPages() {
		const next = { ...resolveProfileSettings(databaseStore.doc?.profileSettings), campaigns: {} };
		databaseStore.setProfileSettings(JSON.stringify(next));
		toast.info(m.settings_reset_pages_done());
	}
	function resetEverything() {
		databaseStore.setProfileSettings(null);
		editorNonce++;
		toast.info(m.settings_reset_all_done());
	}
</script>

<svelte:head><title>{m.settings_page_title()}</title></svelte:head>

<MarginFull>
	<div class="mb-4">
		<BackButton label={m.common_home()} onClick="/" />
	</div>
	<PageLead
		title={m.settings_title()}
		description={m.settings_description()}
		guide={{ href: '/guides/compile-settings', label: m.common_read_guide() }}
	/>

	<DatabaseGate>
		<div class="mb-4">
			<Tabs
				direction="horizontal"
				activeTabIndex={tabIndex}
				onTabChange={(i) => (tab = TABS[i]?.key ?? 'profile')}
				tabs={TABS.map((t) => ({ label: t.label }))}
			/>
		</div>
		{#key editorNonce}
			<ProfileGlobalsEditor
				{initialSettings}
				{tab}
				onChange={(json) => databaseStore.setProfileSettings(json)}
			/>
		{/key}

		<div class="mt-10">
			<SectionSeparator title={m.settings_reset_title()} />
			<div class="mt-2 flex flex-wrap gap-2">
				<!-- Campaign pages' layouts: only there with campaigns and widget editing both on. -->
				{#if !playerCardsOnly && widgetEditing}
					<Button
						icon={FaIconType.Reset}
						label={m.settings_reset_pages_button()}
						onClick={() => (pendingReset = 'pages')}
					/>
				{/if}
				<Button
					danger
					icon={FaIconType.Reset}
					label={m.settings_reset_all_button()}
					onClick={() => (pendingReset = 'all')}
				/>
			</div>
		</div>
	</DatabaseGate>
</MarginFull>

<ConfirmModal
	isOpen={pendingReset !== null}
	title={pendingReset === 'all' ? m.settings_reset_all_button() : m.settings_reset_pages_button()}
	confirmLabel={m.settings_reset_title()}
	danger
	onConfirm={confirmReset}
	onCancel={() => (pendingReset = null)}
>
	{pendingReset === 'all' ? m.settings_reset_all_confirm() : m.settings_reset_pages_confirm()}
</ConfirmModal>
