<!--
@component
A list table, one line per deck or record, whose heading row stays under the site's bar while the
page scrolls past it. The table scrolls sideways in its box, its first column staying (`TABLE_STAY`).
A box that scrolls sideways would hold a sticky heading inside itself, so the heading that stays is a
copy above the box, given the columns' widths and following the box's sideways scroll. The table
keeps its own heading row, flattened to nothing, to size the columns and name them to screen readers.
Without `head` it is the box and its lines alone. Inside a box that scrolls on its own (a window's
list), `inBox` makes the heading stay at that box's top instead of under the site's bar.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** The heading cells (`<th>`), shown in the copy that stays and kept in the table. */
		head?: Snippet;
		/** The rows (`<tr>`). */
		children: Snippet;
		/** The table sits in a box that scrolls on its own, so the heading stays at its top. */
		inBox?: boolean;
	}
	let { head, children, inBox = false }: Props = $props();

	let widths = $state<number[]>([]);
	let tableWidth = $state(0);
	let headBox = $state<HTMLElement>();

	/** Gives the copy the table's column widths, now and whenever they change. */
	function measureColumns(table: HTMLTableElement) {
		const cells = [...(table.tHead?.rows[0]?.cells ?? [])];
		const observer = new ResizeObserver(() => {
			// Measured without any scale the page lays over it (a window growing in as it opens), which
			// would otherwise size the copy smaller than the table.
			const rect = table.getBoundingClientRect();
			const scale = table.offsetWidth ? rect.width / table.offsetWidth : 1;
			tableWidth = rect.width / scale;
			widths = cells.map((c) => c.getBoundingClientRect().width / scale);
		});
		observer.observe(table);
		for (const c of cells) observer.observe(c);
		return { destroy: () => observer.disconnect() };
	}

	function followScroll(e: Event) {
		if (headBox) headBox.scrollLeft = (e.currentTarget as HTMLElement).scrollLeft;
	}
</script>

<div
	class="border-primary-200 dark:border-primary-700 bg-primary-50 dark:bg-primary-900 rounded border text-sm text-black dark:text-white"
>
	{#if head}
		<div
			bind:this={headBox}
			aria-hidden="true"
			class={[
				'bg-primary-50 dark:bg-primary-900 sticky z-30 overflow-hidden rounded-t',
				inBox ? 'top-0' : 'top-(--header-height)'
			]}
		>
			<table class="border-collapse" style="table-layout: fixed; width: {tableWidth}px">
				<colgroup>
					{#each widths as w, i (i)}
						<col style="width: {w}px" />
					{/each}
				</colgroup>
				<thead class="border-primary-200 dark:border-primary-700 border-b">
					<tr>{@render head()}</tr>
				</thead>
			</table>
		</div>
	{/if}
	<div
		class={head ? 'overflow-x-auto rounded-b' : 'overflow-x-auto rounded'}
		onscroll={followScroll}
	>
		<table class="w-full border-collapse" use:measureColumns>
			{#if head}
				<thead class="flat">
					<tr>{@render head()}</tr>
				</thead>
			{/if}
			<tbody>
				{@render children()}
			</tbody>
		</table>
	</div>
</div>

<style>
	/* The table's own heading row: as wide as ever, so it sizes the columns, but with no height. */
	.flat :global(th) {
		height: 0;
		padding-block: 0;
		border: 0;
		line-height: 0;
		opacity: 0;
		pointer-events: none;
		user-select: none;
	}
	/* A heading holding a picture would keep its height; its width still sizes the column. */
	.flat :global(th > *) {
		display: block;
		height: 0;
		overflow: hidden;
	}
</style>
