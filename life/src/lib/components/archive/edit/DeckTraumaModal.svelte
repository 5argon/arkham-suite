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
		type DeckTrauma
	} from '$lib/campaign/decks/deck-trauma';
	import { DECK_END_LABEL } from '$lib/campaign/decks/deck-end-label';
	import * as m from '$lib/paraglide/messages.js';
	import TraumaMark from '$lib/components/campaign/TraumaMark.svelte';
	import Stepper from './Stepper.svelte';

	interface Props {
		isOpen: boolean;
		/** The investigator's name. */
		name: string;
		trauma: DeckTrauma | undefined;
		/** The investigator's health and sanity, which their trauma can reach. */
		limits: { health: number | null; sanity: number | null };
		onChange: (trauma: DeckTrauma) => void;
		onClose: () => void;
	}
	let { isOpen, name, trauma, limits, onChange, onClose }: Props = $props();

	type EndChoice = DeckEnd | 'none';
	const END_CHOICES: { value: EndChoice; label: string }[] = [
		{ value: 'none', label: m.archive_deck_trauma_none() },
		...DECK_ENDS.map((e) => ({ value: e, label: DECK_END_LABEL[e]() }))
	];

	const set = (patch: Partial<DeckTrauma>) => onChange({ ...trauma, ...patch });

	/** The end their trauma brings when none is picked. */
	const implied = $derived(
		trauma && !trauma.end ? impliedEnd(trauma, limits.health, limits.sanity) : undefined
	);
</script>

<Modal {isOpen} {onClose} title={m.archive_deck_trauma_title({ name })} maxWidth="sm">
	<div class="flex flex-col gap-4 py-2">
		<p class="text-primary-500 dark:text-primary-400 text-sm">{m.archive_deck_trauma_help()}</p>
		<div class="flex flex-col gap-2">
			<div class="flex items-center justify-between gap-3">
				<span class="flex items-center gap-1.5 text-sm font-semibold text-black dark:text-white">
					<TraumaMark kind="physical" />{m.investigators_trauma_physical()}
				</span>
				<Stepper value={trauma?.physical ?? 0} onChange={(physical) => set({ physical })} />
			</div>
			<div class="flex items-center justify-between gap-3">
				<span class="flex items-center gap-1.5 text-sm font-semibold text-black dark:text-white">
					<TraumaMark kind="mental" />{m.investigators_trauma_mental()}
				</span>
				<Stepper value={trauma?.mental ?? 0} onChange={(mental) => set({ mental })} />
			</div>
		</div>
		{#if implied}
			<p class="text-primary-700 dark:text-primary-300 text-sm" role="note">
				{implied === 'killed'
					? m.archive_deck_trauma_implied_killed({ health: limits.health ?? 0 })
					: m.archive_deck_trauma_implied_insane({ sanity: limits.sanity ?? 0 })}
			</p>
		{/if}
		<RadioButtons
			vertical
			label={m.archive_deck_trauma_end()}
			choices={END_CHOICES}
			selectedValue={trauma?.end ?? implied ?? 'none'}
			onChange={(v: EndChoice) => set({ end: v === 'none' ? undefined : v })}
		/>
	</div>
</Modal>
