<!--
@component
Tags whose names are two parts put together, as a table: a column starts the name and a row ends it. Each
cell has the number of cards and goes to the tag's page.
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { countOf, hrefOf } from '$lib/tag-explorer';
	import type { TagTable } from '$lib/tag-study';
	import type { TagTexts } from '$lib/tag-text';
	import TagText from './TagText.svelte';

	interface Prop {
		table: TagTable;
		texts: TagTexts;
	}
	const { table, texts }: Prop = $props();

	const cellClass = 'border-primary-200 dark:border-primary-800 border-b px-2 py-1';
</script>

<dl class="mb-2 text-sm">
	{#each table.columns as column (column)}
		{@const about = texts.of(`${column}*`)}
		{#if about}
			<div class="flex flex-wrap gap-x-3">
				<dt class="text-primary-900 dark:text-primary-100 font-semibold">{column}</dt>
				<dd><TagText markdown={about.short} /></dd>
			</div>
		{/if}
	{/each}
</dl>
<div class="overflow-x-auto text-sm">
	<table class="text-primary-900 dark:text-primary-100">
		<thead>
			<tr>
				<td></td>
				{#each table.columns as column (column)}
					<th class="{cellClass} text-center font-semibold" scope="col">{column}</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each table.rows as row (row.ending)}
				<tr>
					<th class="{cellClass} text-left font-semibold whitespace-nowrap" scope="row"
						>{row.ending}</th
					>
					{#each row.tags as tag, i (table.columns[i])}
						<td class="{cellClass} text-center">
							{#if tag}
								<a
									aria-label={tag}
									data-tag={tag}
									class="hover:bg-primary-200 dark:hover:bg-primary-800 block rounded tabular-nums underline"
									href={resolve(hrefOf(tag) as '/')}>{countOf(tag)}</a
								>
							{/if}
						</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
</div>
