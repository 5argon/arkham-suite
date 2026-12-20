<script lang="ts">
	import { browser } from '$app/env';
	import {
		Button,
		Checkbox,
		Dropdown,
		type Option,
		SectionSeparator,
		TextInput,
		TextParagraph
	} from '@5argon/arkham-life-ui';
	import type { ExportOptions } from '$lib/proto/generated/export_options';
	import {
		type UpgradeExportOptions,
		UpgradeExportOptions_UpgradeExportStyle
	} from '$lib/proto/generated/upgrade_export';
	import {
		makeUpgradePlannerUrl,
		type UpgradeExport,
		upgradeExportCenter,
		type UpgradeExportRow,
		upgradeExportToProtoString
	} from '$lib/tool/script/export/export-tools-center';
	import type { CardWithQuantity } from '$lib/tool/script/export/proto-string-restore';
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		exportRows: UpgradeExportRow[];
		upgradeExportOptions: UpgradeExportOptions;
		exportOptions: ExportOptions;
		cardsMain?: CardWithQuantity[];
		cardsSide?: CardWithQuantity[];
		onChangeUpgradeExportOptions: (n: UpgradeExportOptions) => void;
	}

	let {
		exportRows,
		upgradeExportOptions = $bindable(),
		exportOptions,
		cardsMain = [],
		cardsSide = [],
		onChangeUpgradeExportOptions
	}: Props = $props();

	const ue = $derived<UpgradeExport>({
		upgradeExportOptions: upgradeExportOptions,
		exportOptions: exportOptions,
		upgradeRows: exportRows,
		cardsMain: cardsMain,
		cardsSide: cardsSide
	});

	const exportText = $derived(upgradeExportCenter(ue));
	const dataCode = $derived(upgradeExportToProtoString(ue));
	const link = $derived(makeUpgradePlannerUrl(dataCode));

	const exportStyleDescription = $derived.by(() => {
		const currentExportStyle = upgradeExportOptions.upgradeExportStyle;
		switch (currentExportStyle) {
			case UpgradeExportOptions_UpgradeExportStyle.MarkdownArkhamDb:
				return m.tool_upgrade_export_arkhamdb_help();
			case UpgradeExportOptions_UpgradeExportStyle.MarkdownArkhamCards:
				return m.tool_upgrade_export_arkhamcards_help();
			default:
				return '';
		}
	});

	const exportFormatOptions: Option<number>[] = [
		{
			value: UpgradeExportOptions_UpgradeExportStyle.MarkdownArkhamDb,
			label: 'Markdown (arkhamdb.com/arkham.build)'
		},
		{
			value: UpgradeExportOptions_UpgradeExportStyle.MarkdownArkhamCards,
			label: 'Markdown (ArkhamCards)'
		}
	];

	let selectedExportStyle = $state(
		upgradeExportOptions.upgradeExportStyle === UpgradeExportOptions_UpgradeExportStyle.Unknown
			? UpgradeExportOptions_UpgradeExportStyle.MarkdownArkhamDb
			: upgradeExportOptions.upgradeExportStyle
	);

	function copyToClipboard(s: string) {
		if (browser) {
			navigator.clipboard.writeText(s);
		}
	}

	function handleExportStyleChange(value: number) {
		const n = { ...upgradeExportOptions };
		n.upgradeExportStyle = value;
		selectedExportStyle = value;
		onChangeUpgradeExportOptions(n);
	}
</script>

<div class="space-y-4">
	<SectionSeparator title={m.tool_upgrade_text()} />
	<div class="mb-4">
		<Dropdown
			bind:value={selectedExportStyle}
			label={m.tool_upgrade_export_format()}
			onchange={handleExportStyleChange}
			options={exportFormatOptions}
		/>
		{#if exportStyleDescription}
			<TextParagraph>
				{exportStyleDescription}
			</TextParagraph>
		{/if}
	</div>
	{#if upgradeExportOptions.upgradeExportStyle === UpgradeExportOptions_UpgradeExportStyle.MarkdownArkhamDb}
		{@const splitDividerChecked = upgradeExportOptions.splitDivider}
		{@const showLinkChecked = upgradeExportOptions.showLink}
		<div>
			<Checkbox
				checked={splitDividerChecked}
				label={m.tool_upgrade_split_divider()}
				onChange={() => {
					upgradeExportOptions.splitDivider = !splitDividerChecked;
					onChangeUpgradeExportOptions({ ...upgradeExportOptions });
				}}
			/>
		</div>
		<Checkbox
			checked={showLinkChecked}
			label={m.tool_upgrade_show_link()}
			onChange={() => {
				upgradeExportOptions.showLink = !showLinkChecked;
				onChangeUpgradeExportOptions({ ...upgradeExportOptions });
			}}
		/>
		{#if upgradeExportOptions.showLink}
			<TextInput
				bind:value={upgradeExportOptions.showLinkText}
				label={m.tool_upgrade_link_text()}
				onblur={() => onChangeUpgradeExportOptions({ ...upgradeExportOptions })}
			/>
		{/if}
	{/if}

	<div class="space-y-2">
		<Button
			label={m.tool_upgrade_copy_to_clipboard()}
			onClick={() => copyToClipboard(exportText)}
		/>
		<textarea
			class="w-full rounded-lg border border-primary-300 dark:border-primary-700 bg-white dark:bg-primary-900 text-primary-900 dark:text-primary-100 p-3"
			readonly
			rows={10}>{exportText}</textarea
		>
	</div>

	<SectionSeparator title={m.tool_upgrade_link()} />
	<TextParagraph>
		{m.tool_upgrade_link_help()}
	</TextParagraph>
	<div class="space-y-2">
		<Button label={m.tool_upgrade_copy_to_clipboard()} onClick={() => copyToClipboard(link)} />
		<textarea
			class="w-full rounded-lg border border-primary-300 dark:border-primary-700 bg-white dark:bg-primary-900 text-primary-900 dark:text-primary-100 p-3"
			readonly
			rows={5}>{link}</textarea
		>
	</div>

	<SectionSeparator title={m.tool_upgrade_data_code()} />
	<TextParagraph>
		{m.tool_upgrade_data_code_help()}
	</TextParagraph>
	<div class="space-y-2">
		<Button label={m.tool_upgrade_copy_to_clipboard()} onClick={() => copyToClipboard(dataCode)} />
		<textarea
			class="w-full rounded-lg border border-primary-300 dark:border-primary-700 bg-white dark:bg-primary-900 text-primary-900 dark:text-primary-100 p-3"
			readonly
			rows={5}>{dataCode}</textarea
		>
	</div>
</div>
