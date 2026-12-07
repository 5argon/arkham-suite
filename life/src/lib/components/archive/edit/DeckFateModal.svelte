<!--
@component
What the campaign did to one deck's investigator: the physical and mental trauma they ended it with,
and whether it killed them, drove them insane or devoured them. Each change is saved as it is made.
Trauma reaching their health or sanity shows them killed or insane without recording it, as
ArkhamCards does, so lowering it brings them back; an end picked here stays.
-->
<script lang="ts">
	import { Modal, RadioButtons } from '@5argon/arkham-life-ui';
	import {
		DECK_ENDS,
		impliedEnd,
		type DeckEnd,
		type DeckFate
	} from '$lib/campaign/decks/deck-fate';
	import { DECK_END_LABEL } from '$lib/campaign/decks/deck-fate-label';
	import * as m from '$lib/paraglide/messages.js';
	import Stepper from './Stepper.svelte';

	interface Props {
		isOpen: boolean;
		/** The investigator's name. */
		name: string;
		fate: DeckFate | undefined;
		/** The investigator's health and sanity, which their trauma can reach. */
		limits: { health: number | null; sanity: number | null };
		onChange: (fate: DeckFate) => void;
		onClose: () => void;
	}
	let { isOpen, name, fate, limits, onChange, onClose }: Props = $props();

	type EndChoice = DeckEnd | 'none';
	const END_CHOICES: { value: EndChoice; label: string }[] = [
		{ value: 'none', label: m.archive_deck_fate_none() },
		...DECK_ENDS.map((e) => ({ value: e, label: DECK_END_LABEL[e]() }))
	];

	const set = (patch: Partial<DeckFate>) => onChange({ ...fate, ...patch });

	/** The end their trauma brings when none is picked. */
	const implied = $derived(
		fate && !fate.end ? impliedEnd(fate, limits.health, limits.sanity) : undefined
	);
</script>

<Modal {isOpen} {onClose} title={m.archive_deck_fate_title({ name })} maxWidth="sm">
	<div class="flex flex-col gap-4 py-2">
		<p class="text-primary-500 dark:text-primary-400 text-sm">{m.archive_deck_fate_help()}</p>
		<div class="flex flex-col gap-2">
			<div class="flex items-center justify-between gap-3">
				<span class="text-sm font-semibold text-black dark:text-white">
					{m.investigators_fates_physical()}
				</span>
				<Stepper value={fate?.physical ?? 0} onChange={(physical) => set({ physical })} />
			</div>
			<div class="flex items-center justify-between gap-3">
				<span class="text-sm font-semibold text-black dark:text-white">
					{m.investigators_fates_mental()}
				</span>
				<Stepper value={fate?.mental ?? 0} onChange={(mental) => set({ mental })} />
			</div>
		</div>
		{#if implied}
			<p class="text-primary-700 dark:text-primary-300 text-sm" role="note">
				{implied === 'killed'
					? m.archive_deck_fate_implied_killed({ health: limits.health ?? 0 })
					: m.archive_deck_fate_implied_insane({ sanity: limits.sanity ?? 0 })}
			</p>
		{/if}
		<RadioButtons
			vertical
			label={m.archive_deck_fate_end()}
			choices={END_CHOICES}
			selectedValue={fate?.end ?? implied ?? 'none'}
			onChange={(v: EndChoice) => set({ end: v === 'none' ? undefined : v })}
		/>
	</div>
</Modal>
