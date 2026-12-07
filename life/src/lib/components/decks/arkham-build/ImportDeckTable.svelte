<!-- @component The decks of an import step as a table, one line per deck (`ImportDeckRow`), under the columns' headings. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import * as m from '$lib/paraglide/messages.js';
	import { TABLE_BOX, TABLE_HEAD, TABLE_STAY } from '../deck-table';

	let { children }: { children: Snippet } = $props();
</script>

<div class={TABLE_BOX}>
	<table class="w-full border-collapse">
		<thead class="border-primary-200 dark:border-primary-700 border-b">
			<tr>
				<th class="{TABLE_HEAD} {TABLE_STAY}">{m.decks_table_deck()}</th>
				<th class={TABLE_HEAD}>{m.decks_arkham_build_table_here()}</th>
				<th class={TABLE_HEAD}>{m.decks_arkham_build_table_updated()}</th>
				<th class="{TABLE_HEAD} text-right">{m.decks_table_upgrades()}</th>
				<th class="{TABLE_HEAD} text-right">{m.decks_table_xp()}</th>
				<th class={TABLE_HEAD}>{m.decks_arkham_build_table_kept()}</th>
				<th class={TABLE_HEAD}>{m.decks_arkham_build_table_tags()}</th>
				<th class={TABLE_HEAD}><span class="sr-only">{m.decks_table_actions()}</span></th>
			</tr>
		</thead>
		<tbody>
			{@render children()}
		</tbody>
	</table>
</div>
