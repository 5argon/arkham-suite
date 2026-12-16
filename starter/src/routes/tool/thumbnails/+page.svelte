<script lang="ts">
	import {
		Button,
		CardFormMultiple,
		Checkbox,
		FormRow,
		HelpParagraph,
		MarginFull,
		PageLead,
		RadioButtons
	} from '@5argon/arkham-life-ui';
	import { card } from '@5argon/arkham-kohaku';
	import { createCardResolver, getAllCards } from '$lib/card-data';
	import OpenGraph from '$lib/components/OpenGraph.svelte';
	import * as m from '$lib/paraglide/messages.js';

	const allCards = getAllCards();
	const cardResolver = createCardResolver();
	const cardAspectRatio = 88 / 61.5;

	type FilterMode = 'deckbuilding' | 'all';
	let filterMode = $state<FilterMode>('deckbuilding');

	// Array of rows, each containing card codes
	let rows = $state<string[][]>([[]]);

	// Array tracking whether each row uses square thumbnails
	let rowSquareModes = $state<boolean[]>([false]);

	// Choose filter based on mode
	const cardFilter = $derived(
		filterMode === 'deckbuilding'
			? card.deckbuildingPlayerCardsFilter
			: card.playerCardsNonCampaignFilter
	);

	// Add a new row
	function addRow() {
		rows = [...rows, []];
		rowSquareModes = [...rowSquareModes, false];
	}

	// Remove a row
	function removeRow(index: number) {
		rows = rows.filter((_, i) => i !== index);
		rowSquareModes = rowSquareModes.filter((_, i) => i !== index);
	}

	// Calculate dimensions for a row
	function getRowDimensions(codes: string[], isSquare: boolean) {
		const effectiveCount = Math.max(3, Math.min(6, codes.length));
		const startingWidth = 470;
		const borderRadius = Math.max(5, 8 - (effectiveCount - 3));

		if (isSquare) {
			// Square mode: width capped at 160px, height equals width
			const width = Math.min(160, Math.floor(startingWidth / effectiveCount));
			return { widths: codes.map(() => width), height: width, borderRadius };
		} else {
			// Default mode: rectangular aspect ratio, all cards in a row share the same height,
			// so a horizontal card takes up more of the row's width than a vertical one
			const isHorizontal = codes.map((code) => card.isHorizontalCard(cardResolver.resolve(code)));
			const horizontalCount = isHorizontal.filter(Boolean).length;
			const verticalCount = codes.length - horizontalCount;
			const widthUnits = Math.max(3, verticalCount + horizontalCount * cardAspectRatio ** 2);
			const verticalWidth = Math.floor(startingWidth / widthUnits);
			const height = Math.round(verticalWidth * cardAspectRatio);
			const horizontalWidth = Math.round(height * cardAspectRatio);
			const widths = isHorizontal.map((horizontal) => (horizontal ? horizontalWidth : verticalWidth));
			return { widths, height, borderRadius };
		}
	}

	// Generate HTML for the thumbnail table
	const generatedHtml = $derived.by(() => {
		if (rows.length === 0 || rows.every((row) => row.length === 0)) {
			return '';
		}

		const tables: string[] = [];

		for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
			const row = rows[rowIndex];
			if (row.length === 0) continue;

			const isSquare = rowSquareModes[rowIndex] || false;
			const { widths, height, borderRadius } = getRowDimensions(row, isSquare);
			const baseUrl = isSquare
				? 'https://assets.arkham.build/thumbnails'
				: 'https://assets.arkham.build/optimized';

			// Each row is its own table with fixed layout to control column widths
			let tableHtml =
				'<table style="margin:0 auto; border-spacing: 4px; border-collapse: separate; table-layout: fixed; width:fit-content;">\n';

			// Define column widths using colgroup
			tableHtml += '<colgroup>\n';
			for (const width of widths) {
				tableHtml += `<col style="width: ${width}px; max-width: ${width}px;">\n`;
			}
			tableHtml += '</colgroup>\n';

			tableHtml += '<tr>\n';

			// Generate table cells for each image
			for (let i = 0; i < row.length; i++) {
				tableHtml += `<td style="padding:0;"><img style="height:${height}px; width:${widths[i]}px; border-radius: ${borderRadius}px;" src="${baseUrl}/${row[i]}.avif"/></td>\n`;
			}

			tableHtml += '</tr>\n';
			tableHtml += '</table>\n';

			tables.push(tableHtml);
		}

		return tables.join('\n');
	});

	// Copy to clipboard
	async function copyToClipboard() {
		try {
			await navigator.clipboard.writeText(generatedHtml);
			alert(m.tool_thumbnails_copied_alert());
		} catch (err) {
			console.error('Failed to copy:', err);
			alert(m.tool_thumbnails_copy_failed_alert());
		}
	}
</script>

<OpenGraph
	description={m.tool_thumbnails_og_description()}
	image="image/resource/thumbnails.webp"
	title={m.tool_thumbnails_title()}
	url="/tool/thumbnails"
/>

<PageLead description={m.tool_thumbnails_description()} title={m.tool_thumbnails_title()} />

<HelpParagraph>
	{m.tool_thumbnails_rounded_corners_help()}
</HelpParagraph>

<MarginFull>
	<FormRow>
		<RadioButtons
			bind:selectedValue={filterMode}
			choices={[
				{ value: 'deckbuilding', label: m.tool_thumbnails_deckbuilding_player_cards() },
				{ value: 'all', label: m.tool_thumbnails_all_player_cards() }
			]}
			label={m.tool_thumbnails_card_filter()}
		/>

		<Button label={m.tool_thumbnails_add_row()} onClick={addRow} />
	</FormRow>

	<!-- Rows -->
	<div class="mt-8 flex flex-col gap-6">
		{#each rows as row, i (i)}
			<div class="border-primary-300 dark:border-primary-700 rounded border p-4">
				<div class="mb-4 flex items-center justify-between">
					<div class="flex items-center gap-4">
						<h3 class="text-primary-900 dark:text-primary-100 text-lg font-semibold">
							{m.tool_thumbnails_row_heading({ row: i + 1, count: row.length })}
						</h3>
						<Checkbox label={m.tool_thumbnails_square()} bind:checked={rowSquareModes[i]} />
					</div>
					{#if rows.length > 1}
						<Button label={m.tool_thumbnails_remove_row()} onClick={() => removeRow(i)} />
					{/if}
				</div>

				<CardFormMultiple
					label={m.tool_thumbnails_search_label()}
					cards={allCards}
					selectedCodes={row}
					onSelectionChange={(codes: string[]) => {
						// Limit to 6 cards per row
						rows[i] = codes.slice(0, 6);
					}}
					placeholder={m.common_search_placeholder()}
					filter={cardFilter}
				/>
			</div>
		{/each}
	</div>

	<!-- Preview -->
	{#if generatedHtml}
		<div class="mt-8">
			<h2 class="text-primary-900 dark:text-primary-100 mb-4 text-xl font-bold">
				{m.tool_thumbnails_preview()}
			</h2>
			<div
				class="bg-primary-50 dark:bg-primary-900/30 border-primary-300 dark:border-primary-700 rounded border p-6"
			>
				<!-- eslint-disable-next-line svelte/no-at-html-tags -->
				{@html generatedHtml}
			</div>
		</div>

		<!-- Generated HTML -->
		<div class="mt-8">
			<div class="mb-4 flex items-center justify-between">
				<h2 class="text-primary-900 dark:text-primary-100 text-xl font-bold">
					{m.tool_thumbnails_generated_html()}
				</h2>
				<Button label={m.tool_thumbnails_copy_to_clipboard()} onClick={copyToClipboard} />
			</div>
			<textarea
				class="bg-primary-50 dark:bg-primary-900 text-primary-900 dark:text-primary-100 border-primary-300 dark:border-primary-700 w-full rounded border p-4 font-mono text-sm"
				rows="15"
				readonly
				value={generatedHtml}
			></textarea>
		</div>
	{/if}
</MarginFull>
