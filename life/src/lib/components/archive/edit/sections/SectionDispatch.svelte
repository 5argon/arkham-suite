<!--
@component
One campaign-data log section under its sheet title, recorded by the component for its `type`.
-->
<script lang="ts">
	import type { ResolvedLogEntry } from '@5argon/arkham-campaign-data';
	import type { Card } from '@5argon/arkham-kohaku';
	import { SectionSeparator } from '@5argon/arkham-life-ui';
	import { sectionTitle } from '$lib/campaign/records/campaign-log-source';
	import { baseFamilyOf } from '$lib/campaign/records/campaign-family';
	import NotesSection from './NotesSection.svelte';
	import CounterSection from './CounterSection.svelte';
	import InvestigatorCounterSection from './InvestigatorCounterSection.svelte';
	import CardsSection from './CardsSection.svelte';
	import ChecklistSection from './ChecklistSection.svelte';
	import RelationshipSection from './RelationshipSection.svelte';
	import SuppliesSection from './SuppliesSection.svelte';
	import KeysSection from './KeysSection.svelte';
	import PartnerSection from './PartnerSection.svelte';
	import GlyphsSection from './GlyphsSection.svelte';
	import SealsSection from './SealsSection.svelte';
	import DayTimeSection from './DayTimeSection.svelte';
	import type { ResolvedTask } from '$lib/campaign/campaigns/tdc-task';
	import type { TimeLetter } from '$lib/campaign/campaigns/tsk/time-track';
	import type { RosterSectionProps } from './types';

	interface Props extends RosterSectionProps {
		cards: Card[];
		/** Side-story entries offered in notes sections. */
		extraEntries?: ResolvedLogEntry[];
		extraSource?: Map<string, string>;
		/** A standalone archive drops the "Campaign " prefix from section titles. */
		standalone?: boolean;
		/** TDC's tasks, picked or worked out, by canonical investigator. */
		tasks?: ReadonlyMap<string, ResolvedTask>;
		/** Sets an investigator's TDC task. */
		onTaskChange?: (investigator: string, task: string | null) => void;
		/** The Scarlet Keys' Time Passed letters, and writing one under a spot. */
		timeLetters?: TimeLetter[];
		onTimeLetterChange?: (letter: string, spot: number) => void;
		/** The header this section sits under (Missing Persons): its heading is an inner one, without
		 *  the header's name repeated in front ("Missing Persons - Gavriella Mizrah" reads "Gavriella
		 *  Mizrah"). */
		group?: string;
	}
	let {
		cards,
		extraEntries = [],
		extraSource,
		standalone = false,
		tasks,
		onTaskChange,
		timeLetters,
		onTimeLetterChange,
		group,
		...props
	}: Props = $props();

	const title = $derived.by(() => {
		const t = sectionTitle(props.log, props.section.id);
		if (group && t.startsWith(`${group} - `)) return t.slice(group.length + 3);
		return standalone ? t.replace(/^Campaign /, '') : t;
	});
</script>

<div class="space-y-3">
	<SectionSeparator {title} inner={!!group} />

	{#if props.section.type === 'count'}
		<CounterSection {...props} {timeLetters} {onTimeLetterChange} />
	{:else if props.section.type === 'investigatorCount'}
		<InvestigatorCounterSection {...props} {tasks} {onTaskChange} />
	{:else if props.section.type === 'cards'}
		<CardsSection {...props} {cards} />
	{:else if props.section.type === 'checklist' || props.section.type === 'investigatorChecklist'}
		<ChecklistSection {...props} />
	{:else if props.section.type === 'relationship'}
		<RelationshipSection {...props} />
	{:else if props.section.type === 'supplies'}
		<SuppliesSection {...props} />
	{:else if props.section.type === 'scarletKeys'}
		<KeysSection {...props} />
	{:else if props.section.type === 'partner'}
		<PartnerSection {...props} />
	{:else if props.section.type === 'glyphs'}
		<GlyphsSection {...props} />
	{:else if props.section.type === 'seals'}
		<SealsSection {...props} />
	{:else if baseFamilyOf(props.log) === 'fhv' && props.section.id === 'current_day'}
		<DayTimeSection {...props} />
	{:else}
		<!-- notes, and any other type as notes -->
		<!-- A standalone has no Physical Log Simulation, the one place a custom line shows. -->
		<NotesSection
			{...props}
			{extraEntries}
			{extraSource}
			customLines={!standalone && props.section.id === 'campaign_notes'}
		/>
	{/if}
</div>
