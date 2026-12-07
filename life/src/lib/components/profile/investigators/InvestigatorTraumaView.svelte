<!-- @component The physical and mental trauma campaigns left the investigators with. Nearly every deck takes some, so the counts open nothing. -->
<script lang="ts">
	import type { DeckHistoryEntry } from '$lib/profile/profile-types';
	import { StatNumbers, type StatGroup } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		decks
	}: {
		/** The decks counted: every one, a class's or stat's, or one investigator's. */
		decks: DeckHistoryEntry[];
	} = $props();

	const rows = $derived.by((): StatGroup[] => {
		const sum = (kind: 'physical' | 'mental') =>
			decks.reduce((n, d) => n + (d.trauma?.[kind] ?? 0), 0);
		return [
			{
				stats: [
					{ label: m.investigators_trauma_physical(), value: sum('physical'), trauma: 'physical' },
					{ label: m.investigators_trauma_mental(), value: sum('mental'), trauma: 'mental' }
				]
			}
		];
	});
</script>

<StatNumbers {rows} empty={m.investigators_trauma_empty()} />
