<!--
@component
Filters for the arkham.build import list: investigators, class, ticked or not, whether the deck is
already here, upgrades, whether arkham.build finds it legal and where it kept it. Selections stay drafts until Apply. Mount it only while it is open.
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import {
		Button,
		CardFormMultiple,
		FaIconType,
		Modal,
		type SelectedCardEntry
	} from '@5argon/arkham-life-ui';
	import type { Card } from '@5argon/arkham-kohaku';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode } from '$lib/card-data';
	import FacetCheckboxes from '$lib/components/archive/FacetCheckboxes.svelte';
	import {
		emptyFacets,
		type ArkhamBuildStorage,
		type RowFacets
	} from '$lib/database/arkham-build-import';

	interface Props {
		isOpen: boolean;
		/** The applied facets; the modal starts its drafts from them each time it opens. */
		facets: RowFacets;
		/** Canonical investigator codes in the file. */
		investigators: string[];
		classes: string[];
		kept: ArkhamBuildStorage[];
		keptLabel: Record<ArkhamBuildStorage, string>;
		/** Some deck in the file is not legal on arkham.build. */
		hasProblems: boolean;
		onApply: (facets: RowFacets) => void;
		onClose: () => void;
	}
	let {
		isOpen,
		facets,
		investigators,
		classes,
		kept,
		keptLabel,
		hasProblems,
		onApply,
		onClose
	}: Props = $props();

	// Mounted each time it opens, so the drafts start from the applied facets.
	let drafts = $state<RowFacets>(copy(untrack(() => facets)));

	function copy(f: RowFacets): RowFacets {
		return {
			ticked: new Set(f.ticked),
			here: new Set(f.here),
			upgraded: new Set(f.upgraded),
			legal: new Set(f.legal),
			kept: new Set(f.kept),
			classes: new Set(f.classes),
			investigators: new Set(f.investigators)
		};
	}

	function toggle<K extends keyof RowFacets>(facet: K, value: string) {
		const next = new Set(drafts[facet] as Set<string>);
		if (next.has(value)) next.delete(value);
		else next.add(value);
		drafts = { ...drafts, [facet]: next };
	}

	const investigatorCards = $derived(
		investigators.flatMap((code) => cardByCode(code) ?? []) as Card[]
	);
	const entries = $derived([...drafts.investigators].map((code): SelectedCardEntry => ({ code })));
</script>

<Modal {isOpen} {onClose} title={m.decks_page_filter_title()} maxWidth="lg">
	<div class="flex flex-col gap-4 py-2">
		{#if investigatorCards.length > 1}
			<section>
				<CardFormMultiple
					label={m.common_filter_investigators()}
					cards={investigatorCards}
					selectedEntries={entries}
					onEntriesChange={(picked) =>
						(drafts = { ...drafts, investigators: new Set(picked.map((e) => e.code)) })}
					allowDuplicates={false}
				/>
			</section>
		{/if}
		{#if classes.length > 1}
			<FacetCheckboxes
				title={m.decks_page_filter_classes()}
				options={classes.map((cls) => ({ value: cls, label: m.shared_class({ class: cls }) }))}
				selected={drafts.classes}
				onToggle={(v) => toggle('classes', v)}
			/>
		{/if}
		<FacetCheckboxes
			title={m.decks_arkham_build_filter_ticked()}
			options={[
				{ value: 'yes', label: m.decks_arkham_build_show_ticked() },
				{ value: 'no', label: m.decks_arkham_build_show_unticked() }
			]}
			selected={drafts.ticked}
			onToggle={(v) => toggle('ticked', v)}
		/>
		<FacetCheckboxes
			title={m.decks_arkham_build_filter_status()}
			options={[
				{ value: 'new', label: m.decks_arkham_build_new() },
				{ value: 'here', label: m.decks_arkham_build_show_recorded() }
			]}
			selected={drafts.here}
			onToggle={(v) => toggle('here', v)}
		/>
		<FacetCheckboxes
			title={m.decks_arkham_build_filter_upgrades()}
			options={[
				{ value: 'yes', label: m.decks_arkham_build_upgrades_yes() },
				{ value: 'no', label: m.decks_arkham_build_upgrades_no() }
			]}
			selected={drafts.upgraded}
			onToggle={(v) => toggle('upgraded', v)}
		/>
		{#if hasProblems}
			<FacetCheckboxes
				title={m.decks_arkham_build_filter_legal()}
				options={[
					{ value: 'legal', label: m.decks_arkham_build_legal() },
					{ value: 'problem', label: m.decks_arkham_build_not_legal() }
				]}
				selected={drafts.legal}
				onToggle={(v) => toggle('legal', v)}
			/>
		{/if}
		{#if kept.length > 1}
			<FacetCheckboxes
				title={m.decks_arkham_build_kept()}
				options={kept.map((k) => ({ value: k, label: keptLabel[k] }))}
				selected={drafts.kept}
				onToggle={(v) => toggle('kept', v)}
			/>
		{/if}
	</div>

	{#snippet footer()}
		<div class="flex justify-between gap-2">
			<Button
				label={m.common_filter_clear()}
				icon={FaIconType.Clear}
				onClick={() => onApply(emptyFacets())}
			/>
			<Button label={m.common_filter_apply()} highlighted onClick={() => onApply(drafts)} />
		</div>
	{/snippet}
</Modal>
