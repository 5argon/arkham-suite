<!-- @component The open database at a glance: the file it is saved in and what it holds. -->
<script lang="ts">
	import { BorderedContainer } from '@5argon/arkham-life-ui';
	import { formatFinishDate } from '$lib/campaign/utils/format-date';
	import { StatNumbers, type Stat } from '$lib/components/profile/_primitives';
	import type { DatabaseDocument } from '$lib/database/document';
	import { databaseOverview } from '$lib/database/overview';
	import { saveStatus } from '$lib/database/save-status.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import { playerCardsOnly } from '$lib/features';
	import { fileSize } from './file-size';

	let { doc }: { doc: DatabaseDocument } = $props();

	const overview = $derived(databaseOverview(doc));
	const file = $derived(saveStatus.file);

	const lastSaved = $derived.by(() => {
		const at = saveStatus.lastSavedAt;
		if (at == null) return m.database_save_never();
		const time = new Date(at).toLocaleString(undefined, {
			dateStyle: 'medium',
			timeStyle: 'short'
		});
		return m.front_overview_saved_at({ time, ago: saveStatus.lastSavedAgo ?? '' });
	});

	const dates = $derived.by(() => {
		if (!overview.campaignDates) return '—';
		const first = formatFinishDate(overview.campaignDates.first);
		const last = formatFinishDate(overview.campaignDates.last);
		return first === last ? first : `${first} – ${last}`;
	});

	const facts = $derived([
		{ label: m.front_overview_size(), value: file ? fileSize(file.bytes) : '—' },
		{ label: m.front_overview_last_saved(), value: lastSaved },
		{ label: m.front_overview_unsaved(), value: String(saveStatus.changes) },
		// Campaign finish dates: a player-cards-only build has no campaigns to date.
		...(playerCardsOnly ? [] : [{ label: m.front_overview_dates(), value: dates }])
	]);

	const stats = $derived.by(() => {
		const out: Stat[] = [
			...(playerCardsOnly
				? []
				: [
						{ label: m.front_overview_campaigns(), value: overview.campaigns },
						{ label: m.front_overview_standalones(), value: overview.standalones }
					]),
			{ label: m.front_overview_decks(), value: overview.decks },
			{ label: m.front_overview_players(), value: overview.players }
		];
		out.push({ label: m.front_overview_play_groups(), value: overview.playGroups });
		if (overview.bookmarks)
			out.push({ label: m.front_overview_bookmarks(), value: overview.bookmarks });
		return out;
	});
</script>

<BorderedContainer>
	<div class="p-1 sm:p-2">
		<p class="text-primary-500 dark:text-primary-400 text-xs">{m.front_overview_open()}</p>
		<h1
			class="text-secondary-900 dark:text-secondary-100 mb-3 text-base leading-tight font-bold wrap-anywhere sm:text-lg"
		>
			{file?.name ?? m.front_overview_unnamed({ name: doc.owner.name })}
		</h1>

		<dl class="mb-5 flex flex-wrap gap-x-10 gap-y-2">
			{#each facts as fact (fact.label)}
				<div>
					<dt class="text-primary-500 dark:text-primary-400 text-xs">{fact.label}</dt>
					<dd class="text-sm text-black tabular-nums dark:text-white">{fact.value}</dd>
				</div>
			{/each}
		</dl>

		<StatNumbers rows={[stats]} />
	</div>
</BorderedContainer>
