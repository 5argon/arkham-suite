<!--
@component
The input for one campaign-data Extra choice: dropdown, radio (labels may carry `[skull]` glyphs),
counter, a filtered card picker, or each investigator's supply purchases. A `cards` choice with a
bearer list gets one box per investigator.
-->
<script lang="ts">
	import { safeMarkup } from '$lib/profile/markup';
	import { CardFormMultiple, Dropdown, RadioButtons } from '@5argon/arkham-life-ui';
	import type { CardCode } from '@5argon/arkham-kohaku';
	import { getAllCards } from '$lib/card-data';
	import { splitCodes } from '$lib/campaign/records/extra-fields';
	import { unwrapLinks } from '$lib/campaign/utils/entry-text';
	import type { ScenarioChoiceDef } from '$lib/campaign/stats/scenario-extras';
	import type { InvestigatorRef } from '$lib/campaign/utils/investigators';
	import { cardPoolFor } from './card-pool';
	import { BLANK_OPTION } from './entry-helpers';
	import InvestigatorCardPicker from './InvestigatorCardPicker.svelte';
	import NumberField from './NumberField.svelte';
	import SupplyPurchasePicker from './SupplyPurchasePicker.svelte';

	interface Props {
		choice: ScenarioChoiceDef;
		value: string;
		investigators: InvestigatorRef[];
		/** The bearer list's value, when the choice has one. */
		bearerValue?: string;
		onChange: (value: string, bearerValue?: string) => void;
	}
	let { choice, value, investigators, bearerValue, onChange }: Props = $props();

	const pool = $derived(
		choice.control === 'cards'
			? cardPoolFor(choice.cardFilter, getAllCards(), new Set(investigators.map((i) => i.code)))
			: []
	);
	/** ArkhamCards' trait markup (`[[Lead]]`) shown as the plain trait name. */
	const label = $derived(unwrapLinks(choice.label));
</script>

{#snippet glyphLabel(text: string)}{@html safeMarkup(text)}{/snippet}

{#if choice.control === 'supplies'}
	<SupplyPurchasePicker
		{label}
		items={choice.items ?? []}
		{value}
		{investigators}
		onChange={(v) => onChange(v)}
	/>
{:else if choice.control === 'cards' && bearerValue !== undefined}
	<div class="max-w-md">
		<p class="text-primary-600 dark:text-primary-300 mb-1 text-xs font-medium">{label}</p>
		<InvestigatorCardPicker
			{investigators}
			cards={pool}
			cardCsv={value}
			investigatorCsv={bearerValue}
			{onChange}
		/>
	</div>
{:else if choice.control === 'cards'}
	<div class="max-w-md">
		<CardFormMultiple
			{label}
			cards={pool}
			selectedCodes={splitCodes(value) as CardCode[]}
			onSelectionChange={(codes) => onChange(codes.join(','))}
			allowDuplicates={false}
		/>
	</div>
{:else if choice.control === 'counter'}
	<!-- A counter's label may be a printed sentence: it runs as wide as a paragraph, the input stays narrow. -->
	<div class="max-w-md [&_input]:w-28 [&_input]:flex-none">
		<NumberField
			{label}
			value={value === '' ? null : Number(value)}
			min={choice.min ?? 0}
			max={choice.max}
			onCommit={(n) => onChange(n == null ? '' : String(n))}
		/>
	</div>
{:else if choice.control === 'radio'}
	<div class="max-w-xs">
		<RadioButtons
			vertical
			{label}
			selectedValue={value}
			onChange={(v) => onChange(String(v))}
			choices={[BLANK_OPTION, ...choice.options]}
			renderLabel={glyphLabel}
		/>
	</div>
{:else}
	<div class="max-w-xs">
		<Dropdown
			{label}
			{value}
			options={[BLANK_OPTION, ...choice.options]}
			onchange={(v) => onChange(v)}
		/>
	</div>
{/if}
