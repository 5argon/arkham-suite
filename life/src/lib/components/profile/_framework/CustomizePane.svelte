<!-- @component A page's "customize widgets" screen: the layout editor for one pane, saved into the database. -->
<script lang="ts">
	import { page } from '$app/state';
	import * as m from '$lib/paraglide/messages.js';
	import {
		BackButton,
		BorderedContainer,
		Button,
		HelpParagraph,
		MarginFull,
		SmallPageLead,
		getToastContext
	} from '@5argon/arkham-life-ui';
	import { databaseStore } from '$lib/database/database.svelte';
	import { resolveProfileSettings, type PaneId } from '$lib/campaign/profile/profile-settings';
	import PaneWidgetEditor from '$lib/components/profile/_framework/PaneWidgetEditor.svelte';
	import Spinner from '$lib/components/Spinner.svelte';

	let {
		pane,
		campaign = null,
		standalone = null,
		title
	}: {
		pane: PaneId;
		campaign?: string | null;
		standalone?: string | null;
		title: string;
	} = $props();

	const initialSettings = $derived(resolveProfileSettings(databaseStore.doc?.profileSettings));
	const backHref = $derived(page.url.pathname.replace(/\/customize\/?$/, ''));
	// Only a `private` profile has a database to save into; these pages reset past the profile
	// layout, so the scope guard lives here.
	const isReadOnly = $derived((page.params as { scope?: string }).scope !== 'private');

	const toast = getToastContext();
	let editor = $state<{ currentPayload(): string }>();
	function save() {
		if (!editor) return;
		databaseStore.setProfileSettings(editor.currentPayload());
		toast.success(m.framework_toast_layout_saved());
	}
</script>

<svelte:head><title>{m.framework_head_customize_title({ title })}</title></svelte:head>

<MarginFull>
	<div class="mb-4 flex items-center justify-between gap-3">
		<BackButton label={m.framework_back()} onClick={backHref} />
		{#if databaseStore.doc && !isReadOnly}
			<Button highlighted label={m.framework_save_layout()} onClick={save} />
		{/if}
	</div>
	<SmallPageLead
		title={m.framework_customize_title({ title })}
		description={m.framework_customize_description()}
	/>
	{#if initialSettings.alwaysDefaultLayouts}
		<p
			class="mb-4 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100"
		>
			{m.framework_customize_defaults_forced()}
		</p>
	{/if}

	{#if databaseStore.status === 'loading'}
		<div class="text-primary-400 flex items-center justify-center gap-2 py-16 text-sm">
			<Spinner />
			{m.framework_loading()}
		</div>
	{:else if !databaseStore.doc}
		<BorderedContainer>
			<div class="p-8"><HelpParagraph>{m.framework_no_database()}</HelpParagraph></div>
		</BorderedContainer>
	{:else if isReadOnly}
		<BorderedContainer>
			<div class="p-8">
				<HelpParagraph>{m.framework_customize_imported_forbidden()}</HelpParagraph>
			</div>
		</BorderedContainer>
	{:else}
		{#key `${pane}:${campaign ?? ''}:${standalone ?? ''}`}
			<PaneWidgetEditor bind:this={editor} {initialSettings} {pane} {campaign} {standalone} />
		{/key}
	{/if}
</MarginFull>
