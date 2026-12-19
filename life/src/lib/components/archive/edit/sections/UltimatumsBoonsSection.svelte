<!-- @component The Ultimatums, Boons and Refractions a record was played with, and the Orthodoxy Compile Settings count on top; for a campaign of an epic campaign, the epic's, shared by all of its campaigns. Every change saves. -->
<script lang="ts">
	import { Button, FaIcon, FaIconType, SearchableDropdown } from '@5argon/arkham-life-ui';
	import { EncounterSetIcon, ProductIcon } from '@5argon/arkham-icon';
	import { campaignToProductMap, Ultimatum } from '@5argon/arkham-kohaku';
	import { u } from '@5argon/arkham-string';
	import * as m from '$lib/paraglide/messages.js';
	import { HoverTip, HoverTipState } from '$lib/components/profile/_primitives';
	import { databaseStore } from '$lib/database/database.svelte';
	import {
		epicCampaigns,
		type CampaignRecord,
		type EpicRecord,
		type StandaloneRecord
	} from '$lib/database/document';
	import {
		automaticOrthodoxy,
		isRefractionId,
		orthodoxyRule,
		ultimatumBoonOptions,
		type UltimatumBoonOption
	} from '$lib/campaign/records/ultimatums-boons';
	import UltimatumBoonBrowser from './UltimatumBoonBrowser.svelte';

	let {
		record,
		epic
	}: {
		record: CampaignRecord | StandaloneRecord;
		/** The Epic Campaign the record is in: the set is its, shared by all of its campaigns. */
		epic?: EpicRecord;
	} = $props();

	/** Where the set is kept: the epic, or the record itself. */
	const holder = $derived(epic ?? record);
	/** For an epic campaign, every campaign's Refractions, in campaign order. */
	const options = $derived(
		ultimatumBoonOptions(
			epic && databaseStore.doc
				? epicCampaigns(databaseStore.doc, epic).map((c) => c.campaignCode)
				: [record.campaignCode],
			'scenario' in record ? (record as StandaloneRecord).scenario : undefined,
			!!epic
		)
	);
	/** The Ultimatum of Orthodoxy counted without being picked, and why: for this campaign's decks. */
	const orthodoxy = $derived(
		automaticOrthodoxy(
			{ ultimatums: holder.ultimatums, decks: record.decks },
			orthodoxyRule(databaseStore.doc?.profileSettings)
		)
	);
	const ORTHODOXY_NOTE = {
		noTabooCards: m.archive_orthodoxy_no_taboo_cards,
		tabooDecks: m.archive_orthodoxy_taboo_decks,
		always: m.archive_orthodoxy_always
	};
	const tip = new HoverTipState();
	const ultimatums = $derived(holder.ultimatums ?? []);
	const boons = $derived(holder.boons ?? []);
	const picked = $derived([...ultimatums, ...boons]);

	type KindKey = 'ultimatums' | 'boons' | 'refractions';
	const GUIDE = '/guides/archive/general';

	/** A picked id the record's campaigns no longer offer still shows, by its id. */
	const unknown = (id: string, kind: 'ultimatum' | 'boon'): UltimatumBoonOption => ({
		id,
		name: id,
		kind,
		text: '',
		campaignModeOnly: false,
		epicCampaignModeOnly: false
	});
	const general = (
		ids: readonly string[],
		all: UltimatumBoonOption[],
		kind: 'ultimatum' | 'boon'
	) =>
		ids
			.filter((id) => !isRefractionId(id))
			.map((id) => all.find((o) => o.id === id) ?? unknown(id, kind));

	/** One box: what can still be added, and what was, the general ones in the order picked and the
	 *  Refractions in campaign order. A campaign with no Refractions has no Refractions box. */
	const kinds = $derived<
		{
			key: KindKey;
			label: string;
			browse: string;
			help: string;
			all: UltimatumBoonOption[];
			picked: UltimatumBoonOption[];
		}[]
	>([
		{
			key: 'ultimatums',
			label: m.archive_ultimatums(),
			browse: m.archive_browse_ultimatums(),
			help: `${GUIDE}#ultimatums-and-boons`,
			all: options.ultimatums,
			picked: general(ultimatums, options.ultimatums, 'ultimatum')
		},
		{
			key: 'boons',
			label: m.archive_boons(),
			browse: m.archive_browse_boons(),
			help: `${GUIDE}#ultimatums-and-boons`,
			all: options.boons,
			picked: general(boons, options.boons, 'boon')
		},
		...(options.refractions.length
			? [
					{
						key: 'refractions' as const,
						label: m.archive_refractions(),
						browse: m.archive_browse_refractions(),
						help: `${GUIDE}#refractions`,
						all: options.refractions,
						picked: options.refractions.filter((o) => picked.includes(o.id))
					}
				]
			: [])
	]);

	/** Add or remove one; a Refraction is kept with the Ultimatums or the Boons by its kind. */
	function toggle(option: UltimatumBoonOption) {
		const list = option.kind === 'ultimatum' ? ultimatums : boons;
		const next = list.includes(option.id)
			? list.filter((id) => id !== option.id)
			: [...list, option.id];
		const save = {
			ultimatums,
			boons,
			[option.kind === 'ultimatum' ? 'ultimatums' : 'boons']: next
		};
		if (epic) databaseStore.setEpicUltimatumsBoons(epic.id, save);
		else databaseStore.setRecordUltimatumsBoons(record.id, save);
	}

	let browsing = $state<KindKey | null>(null);
	const browsed = $derived(kinds.find((k) => k.key === browsing));

	const orthodoxyOption = $derived(
		options.ultimatums.find((o) => o.id === Ultimatum.Orthodoxy) ??
			unknown(Ultimatum.Orthodoxy, 'ultimatum')
	);
</script>

{#snippet line(option: UltimatumBoonOption)}
	<span class="flex items-center">
		<FaIcon icon={option.kind === 'boon' ? FaIconType.Boon : FaIconType.Ultimatum} duotone />
	</span>
	<span class="flex min-w-0 flex-col">
		<span class="text-primary-900 dark:text-primary-100">{option.name}</span>
		{#if option.epicCampaignModeOnly}
			<span class="text-primary-500 text-xs">{m.archive_epic_campaign_mode_only()}</span>
		{:else if option.campaignModeOnly}
			<span class="text-primary-500 text-xs">{m.archive_campaign_mode_only()}</span>
		{:else if option.refraction}
			{@const product = campaignToProductMap[option.refraction.campaign]}
			<span class="text-primary-500 flex flex-wrap items-center gap-x-2 text-xs">
				<span class="flex items-center gap-1">
					{#if product != null}<ProductIcon {product} />{/if}
					{u.campaignName(option.refraction.campaign)}
				</span>
				{#if option.refraction.encounterSet}
					<span class="flex items-center gap-1">
						<EncounterSetIcon encounterSet={option.refraction.encounterSet} />
						{u.encounterSetName(option.refraction.encounterSet)}
					</span>
				{/if}
			</span>
		{/if}
	</span>
{/snippet}

<!-- One root, so opening the modal never adds a child to a parent's spaced list and shifts the page. -->
<div>
	<div class="space-y-3">
		{#each kinds as kind (kind.key)}
			<SearchableDropdown
				label={kind.label}
				helpHref={kind.help}
				labelNote={epic ? m.archive_epic_shared() : undefined}
				items={kind.all}
				searchKeys={['name']}
				filter={(o) => !picked.includes(o.id)}
				onSelect={toggle}
				fuzzyThreshold={0.3}
			>
				{#snippet renderItem(option)}
					{@render line(option)}
				{/snippet}
				{#snippet trailing()}
					<Button
						label={kind.browse}
						icon={FaIconType.CardViewModeScans}
						hideLabel
						onClick={() => (browsing = kind.key)}
					/>
				{/snippet}
				{#snippet selectedItems()}
					{#if kind.key === 'ultimatums' && orthodoxy}
						{@const note = ORTHODOXY_NOTE[orthodoxy]()}
						<!-- Counted by Compile Settings: it can't be removed here; the reason is in its hover tip. -->
						<div
							role="note"
							class="mt-2 flex items-center gap-2 rounded p-1.5"
							onmouseenter={(e) => tip.showSections([orthodoxyOption.text, note], e, true)}
							onmouseleave={tip.hide}
						>
							<Button
								label={m.archive_ultimatum_boon_remove()}
								onClick={() => {}}
								hideLabel
								disabled
								icon={FaIconType.Delete}
							/>
							{@render line(orthodoxyOption)}
							<span class="sr-only">{note}</span>
						</div>
					{/if}
					<div class="mt-2 space-y-1" class:hidden={kind.picked.length === 0}>
						{#each kind.picked as option (option.id)}
							<div
								role="group"
								aria-label={option.name}
								class="hover:bg-primary-100 dark:hover:bg-primary-800 flex items-center gap-2 rounded p-1.5"
								onmouseenter={(e) => tip.showSections([option.text], e, true)}
								onmouseleave={tip.hide}
							>
								<Button
									label={m.archive_ultimatum_boon_remove()}
									onClick={() => toggle(option)}
									hideLabel
									icon={FaIconType.Delete}
								/>
								{@render line(option)}
							</div>
						{/each}
					</div>
				{/snippet}
			</SearchableDropdown>
		{/each}
	</div>

	<HoverTip {tip} markup />

	<UltimatumBoonBrowser
		isOpen={!!browsed}
		title={browsed?.label ?? ''}
		options={browsed?.all ?? []}
		{picked}
		onToggle={(id) => {
			const option = browsed?.all.find((o) => o.id === id);
			if (option) toggle(option);
		}}
		onClose={() => (browsing = null)}
	/>
</div>
