<!-- @component The plays behind a count, newest first: a campaign by its icon and name (pressing it opens its log sheet), a Standalone Archive by its scenario, as table rows: difficulty, date, players (avatars hovering to their names) with the player count, and investigators (more than its players when some were replaced), then how many more the profile doesn't list. Opened by PlaysButton. -->
<script lang="ts">
	import { Modal, PersonAvatar } from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';
	import type { Difficulty } from '$lib/campaign/profile/profile-settings';
	import PlayerCount from '$lib/components/campaign/PlayerCount.svelte';
	import StandaloneBadge from '$lib/components/campaign/StandaloneBadge.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import {
		Chip,
		DifficultyCoin,
		FinishDate,
		HoverTip,
		HoverTipState,
		PlayedIn,
		TipCardSquare,
		WidgetNote,
		WidgetTable,
		widgetTableCell
	} from '../_primitives';
	import { profileDates } from './profile-dates';
	import type { CountedPlays } from './counted-plays.svelte';
	import { getProfileContext } from './profile-context';

	let { viewer }: { viewer: CountedPlays } = $props();

	const profile = getProfileContext();
	const tip = new HoverTipState();
	const dates = profileDates();
	const columns = $derived([
		{ label: m.framework_counted_plays_col_campaign() },
		...(dates.shown ? [{ label: m.framework_counted_plays_col_date() }] : []),
		{ label: m.framework_counted_plays_col_players() },
		{ label: m.framework_counted_plays_col_investigators() }
	]);

	type Players = { players: number; multiHanded?: boolean; hands?: number } | null;
	type Row =
		| {
				kind: 'campaign';
				id: string;
				campaign: { id: string; campaignCode: string; title: string | null; difficulty: string };
				date: number | null;
				investigators: string[];
				players: Players;
				people: { name: string; iconCardCode: string }[];
		  }
		| {
				kind: 'standalone';
				id: string;
				catalogue: string;
				scenario: string;
				name: string;
				difficulty: string;
				date: number | null;
				investigators: string[];
				players: Players;
		  };

	/** The last count opened, kept while the modal fades out after closing. */
	let last: CountedPlays['viewing'] = null;
	const shown = $derived.by(() => {
		if (viewer.viewing) last = viewer.viewing;
		return last;
	});

	/** Every play the payload can show, by its index in `playIds`. */
	const rowsByIndex = $derived.by(() => {
		const payload = profile?.payload;
		const out = new Map<number, Row>();
		if (!payload || !shown) return out;
		const index = new Map(payload.playIds.map((id, i) => [id, i]));
		const teams = new Map(payload.calendar.map((e) => [e.campaignId, e.investigators]));
		for (const c of payload.campaigns) {
			const i = index.get(c.id);
			if (i === undefined) continue;
			out.set(i, {
				kind: 'campaign',
				id: c.id,
				campaign: {
					id: c.id,
					campaignCode: c.campaignCode,
					title: c.title,
					difficulty: c.difficulty
				},
				date: c.finishDate ?? c.startDate,
				investigators: teams.get(c.id) ?? [],
				people: c.players ?? [],
				players: c.playerCount
					? { players: c.playerCount, multiHanded: c.multiHanded, hands: c.hands }
					: null
			});
		}
		for (const stat of payload.standalones)
			for (const play of stat.history) {
				if (play.hostId || play.playIndex === undefined || out.has(play.playIndex)) continue;
				out.set(play.playIndex, {
					kind: 'standalone',
					id: `${stat.catalogueCode}.${stat.scenario}.${play.playIndex}`,
					catalogue: stat.catalogueCode,
					scenario: stat.scenario,
					name: stat.name,
					difficulty: play.difficulty,
					date: play.date,
					investigators: play.investigators,
					players: play.players
						? { players: play.players, multiHanded: play.multiHanded, hands: play.hands }
						: null
				});
			}
		return out;
	});

	const listed = $derived.by(() => {
		if (!shown) return { rows: [] as Row[], more: 0 };
		const rows = shown.plays.flatMap((i) => rowsByIndex.get(i) ?? []);
		rows.sort((a, b) => (b.date ?? -Infinity) - (a.date ?? -Infinity));
		return { rows, more: shown.plays.length - rows.length };
	});
</script>

<Modal
	isOpen={viewer.viewing !== null}
	onClose={viewer.close}
	maxWidth="lg"
	title={shown?.title ?? ''}
>
	{#if shown}
		<WidgetTable {columns} rows={listed.rows} key={(r) => r.id}>
			{#snippet row(r)}
				<td class="{widgetTableCell} align-middle">
					{#if r.kind === 'campaign'}
						<PlayedIn campaign={r.campaign} date={null} named {tip} />
					{:else}
						<span class="flex min-w-0 items-center gap-2">
							<StandaloneBadge catalogue={r.catalogue} scenario={r.scenario} />
							<span class="max-w-28 truncate sm:max-w-48">{r.name}</span>
							<DifficultyCoin difficulty={r.difficulty as Difficulty} size="size-6" {tip} />
						</span>
					{/if}
				</td>
				{#if dates.shown}
					<td class="{widgetTableCell} align-middle"><FinishDate ms={r.date} /></td>
				{/if}
				<td class="{widgetTableCell} align-middle">
					<span class="flex flex-wrap items-center gap-1">
						{#if r.kind === 'campaign'}
							{#each r.people as person, i (i)}
								{@const card = cardByCode(person.iconCardCode)}
								<span
									role="img"
									aria-label={person.name}
									class="flex shrink-0 cursor-default"
									onmouseenter={(e) => tip.showText(person.name, e)}
									onmouseleave={tip.hide}
									><PersonAvatar person={{ name: person.name, avatarCard: card }} size="xs" /></span
								>
							{/each}
						{/if}
						{#if r.players}
							<Chip><PlayerCount {...r.players} {tip} /></Chip>
						{/if}
					</span>
				</td>
				<td class="{widgetTableCell} align-middle">
					<span class="flex flex-wrap gap-1">
						{#each r.investigators as code, i (i)}
							{@const card = cardByCode(code)}
							{#if card}<TipCardSquare {card} {tip} small />{/if}
						{/each}
					</span>
				</td>
			{/snippet}
		</WidgetTable>
		{#if listed.more > 0}
			<WidgetNote>{m.framework_counted_plays_more({ count: listed.more })}</WidgetNote>
		{/if}
	{/if}
</Modal>
<HoverTip {tip} />
