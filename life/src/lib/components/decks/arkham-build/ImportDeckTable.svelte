<!-- @component The decks of an import step as a table, one line per deck (`ImportDeckRow`), under the columns' headings. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import * as m from '$lib/paraglide/messages.js';
	import ListTable from '$lib/components/ListTable.svelte';
	import { TABLE_HEAD, TABLE_STAY, TABLE_STAY_END } from '$lib/components/list-table';

	let { children }: { children: Snippet } = $props();
</script>

<ListTable {children}>
	{#snippet head()}
		<th class="{TABLE_HEAD} {TABLE_STAY}">{m.decks_table_deck()}</th>
		<th class={TABLE_HEAD}>{m.decks_arkham_build_table_here()}</th>
		<th class={TABLE_HEAD}>{m.decks_arkham_build_table_updated()}</th>
		<th class="{TABLE_HEAD} text-right">{m.decks_table_upgrades()}</th>
		<th class="{TABLE_HEAD} text-right">{m.decks_table_xp()}</th>
		<th class={TABLE_HEAD}>{m.decks_arkham_build_table_kept()}</th>
		<th class={TABLE_HEAD}>{m.decks_arkham_build_table_tags()}</th>
		<th class="{TABLE_HEAD} {TABLE_STAY_END}"
			><span class="sr-only">{m.decks_table_actions()}</span></th
		>
	{/snippet}
</ListTable>
