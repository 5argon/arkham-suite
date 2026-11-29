<script lang="ts">
	import {
		BackButton,
		Button,
		MarginFull,
		PageLead,
		SectionSeparator,
		TextButton,
		getToastContext
	} from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { databaseStore } from '$lib/database/database.svelte';
	import { resolveProfileSettings } from '$lib/campaign/profile/profile-settings';
	import ProfileGlobalsEditor from '$lib/components/profile/_framework/ProfileGlobalsEditor.svelte';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import DatabaseGate from '$lib/components/DatabaseGate.svelte';

	const initialSettings = $derived(resolveProfileSettings(databaseStore.doc?.profileSettings));

	const toast = getToastContext();
	let editor = $state<{ currentPayload(): string }>();
	// Remounts the editor after a reset so a later Save does not write its stale controls back.
	let editorNonce = $state(0);
	function save() {
		if (!editor) return;
		databaseStore.setProfileSettings(editor.currentPayload());
		toast.success(m.settings_saved());
	}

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
	<PageLead title={m.settings_title()} description={m.settings_description()} />

	<DatabaseGate>
		{#key editorNonce}
			<ProfileGlobalsEditor bind:this={editor} {initialSettings} />
		{/key}
		<div class="mt-6">
			<Button highlighted label={m.settings_save_button()} onClick={save} />
		</div>

		<div class="mt-8">
			<SectionSeparator title={m.settings_reset_title()} />
			<div class="flex flex-wrap gap-4">
				<TextButton
					tone="warning"
					label={m.settings_reset_pages_button()}
					onClick={() => (pendingReset = 'pages')}
				/>
				<TextButton
					tone="warning"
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
