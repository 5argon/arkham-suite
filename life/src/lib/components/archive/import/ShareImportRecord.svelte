<!--
@component
One campaign or standalone of an `.ahlifecam` being imported: what it is, a tick to take it, and who
its players become. They follow the overview above; "Change for this one" picks for this record
alone.
-->
<script lang="ts">
	import { getCampaignLog } from '@5argon/arkham-campaign-data';
	import { Button, Checkbox, FaIcon, FaIconType, UserDisplay } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode } from '$lib/card-data';
	import CampaignBadge from '$lib/components/campaign/CampaignBadge.svelte';
	import { dateRangeLabel } from '$lib/components/campaign/campaign-identity';
	import { Chip } from '$lib/components/profile/_primitives';
	import type { ParticipantMapping } from '$lib/database/campaign-share';
	import {
		distinctHands,
		isStandaloneRecord,
		resolvePlayerCount,
		resolveSoloType,
		type CampaignParticipant,
		type CampaignRecord,
		type DatabaseDocument,
		type PastGuest
	} from '$lib/database/document';
	import { campaignName, scenarioTitle } from '$lib/database/record-names';
	import GuestChip from '../GuestChip.svelte';
	import RecordBadges from '../RecordBadges.svelte';
	import { soloLabel } from '../solo-label';
	import { standaloneSourceLabel } from '../standalone-labels';
	import ImportTargetButton from './ImportTargetButton.svelte';
	import { importTarget } from './share-import';

	interface Props {
		doc: DatabaseDocument;
		record: CampaignRecord;
		guests: readonly PastGuest[];
		/** Where it stands in the Epic Campaign it is part of. */
		epic?: { n: number; count: number };
		ticked: boolean;
		onToggle: () => void;
		/** Where its players go: the overview's, with this record's own picks on top. */
		mapping: ParticipantMapping;
		/** Players picked for this record alone. */
		own: ParticipantMapping;
		/** Open the picker for one of its players. */
		onPick: (from: CampaignParticipant) => void;
		/** Drop this record's own picks. */
		onFollowOverview: () => void;
	}
	let {
		doc,
		record,
		guests,
		epic,
		ticked,
		onToggle,
		mapping,
		own,
		onPick,
		onFollowOverview
	}: Props = $props();

	let open = $state(false);

	const standalone = $derived(isStandaloneRecord(record) ? record : null);
	const what = $derived(
		standalone
			? `${scenarioTitle(getCampaignLog(standalone.campaignCode), standalone.scenario)} · ${standaloneSourceLabel(standalone.source)}`
			: campaignName(record.campaignCode) || m.archive_campaign_unspecified()
	);
	const dates = $derived(dateRangeLabel(record.startDate, record.finishDate));
	const solo = $derived(
		soloLabel(
			resolveSoloType(record.playerCount, record.participants.length, record.multiHanded),
			distinctHands(record.decks)
		)
	);
	const targets = $derived(
		record.participants.map((p) => ({
			from: p,
			to: importTarget(doc, guests, p, mapping[p.playerCode] ?? p.playerCode)
		}))
	);
	/** Who the record ends up with, once each. */
	const result = $derived([...new Map(targets.map((t) => [t.to.playerCode, t.to])).values()]);
	const hasOwn = $derived(Object.keys(own).length > 0);
	const deckCount = (playerCode: string) =>
		record.decks.filter((d) => d.ownerCode === playerCode).length;
</script>

<div
	class="bg-primary-50 dark:bg-primary-900 border-primary-200 dark:border-primary-700 flex flex-col gap-3 rounded-lg border p-3 shadow-sm {ticked
		? 'outline-secondary-500 dark:outline-secondary-400 outline-2 outline-offset-2'
		: ''}"
>
	<div class="flex min-w-0 items-start gap-3">
		{#if !standalone}
			<CampaignBadge campaignCode={record.campaignCode} />
		{/if}
		<div class="flex min-w-0 flex-1 flex-col gap-1">
			<div class="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
				<span class="min-w-0 truncate font-bold text-black dark:text-white">{record.title}</span>
				<RecordBadges
					draft={record.draft}
					difficulty={record.difficulty}
					playerCount={resolvePlayerCount(record.playerCount, record.participants.length)}
					{solo}
				/>
			</div>
			<p class="text-primary-600 dark:text-primary-300 text-xs">
				{standalone
					? m.archive_import_kind_standalone()
					: epic
						? `${m.archive_epic_campaign()} · ${m.archive_epic_position(epic)}`
						: m.archive_import_kind_campaign()} · {what}{dates ? ` · ${dates}` : ''}
			</p>
		</div>
		<div class="shrink-0">
			<Checkbox label={m.archive_import_take()} checked={ticked} onChange={onToggle} small />
		</div>
	</div>

	{#if ticked && record.participants.length}
		<div class="border-primary-200 dark:border-primary-700 flex flex-col gap-2 border-t pt-2">
			<div class="flex flex-wrap items-center gap-x-4 gap-y-2">
				{#each result as p (p.playerCode)}
					<span class="flex items-center gap-1.5">
						<UserDisplay username={p.name} card={cardByCode(p.iconCardCode) ?? null} size="sm" />
						{#if p.kind !== 'player'}<GuestChip />{/if}
					</span>
				{/each}
				<div class="ml-auto flex items-center gap-2">
					{#if hasOwn}
						<Chip class="bg-yellow-200 text-yellow-900 dark:bg-yellow-700 dark:text-yellow-100">
							{m.archive_import_changed_here()}
						</Chip>
					{/if}
					<Button
						label={open ? m.archive_import_change_done() : m.archive_import_change_here()}
						icon={open ? FaIconType.Collapse : FaIconType.Edit}
						onClick={() => (open = !open)}
					/>
				</div>
			</div>

			{#if open}
				<div class="flex flex-col gap-1">
					{#each targets as { from, to } (from.playerCode)}
						<div class="flex flex-wrap items-center gap-x-2 gap-y-1">
							<div class="flex min-w-0 flex-1 basis-48 items-center gap-2">
								<UserDisplay
									username={from.name}
									card={cardByCode(from.iconCardCode) ?? null}
									size="sm"
								/>
								{#if from.playerCode in own}
									<Chip
										class="shrink-0 bg-yellow-200 text-yellow-900 dark:bg-yellow-700 dark:text-yellow-100"
									>
										{m.archive_import_changed_here()}
									</Chip>
								{/if}
								<span class="text-primary-500 dark:text-primary-400 truncate text-xs">
									<span class="font-mono">{from.playerCode}</span> · {m.archive_import_player_decks(
										{
											count: deckCount(from.playerCode)
										}
									)}
								</span>
							</div>
							<span
								class="text-primary-500 dark:text-primary-400 hidden text-xs sm:inline"
								aria-hidden="true"
							>
								<FaIcon icon={FaIconType.RightSingle} />
							</span>
							<ImportTargetButton
								target={to}
								label={m.archive_import_goes_to({ name: from.name })}
								onclick={() => onPick(from)}
								compact
							/>
						</div>
					{/each}
					{#if hasOwn}
						<div>
							<Button
								label={m.archive_import_follow_overview()}
								icon={FaIconType.Reset}
								onClick={onFollowOverview}
							/>
						</div>
					{/if}
				</div>
			{/if}
		</div>
	{/if}
</div>
