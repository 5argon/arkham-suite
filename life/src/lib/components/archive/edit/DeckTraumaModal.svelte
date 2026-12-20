<!--
@component
What the campaign did to one deck's investigator: the physical and mental trauma they ended it with,
up to their health and sanity, and whether it killed them, drove them insane or devoured them. Each
change is saved as it is made. Auto, the default, reads the end from the trauma (killed or insane at
the limit), so lowering it brings them back; an end picked here stays.
-->
<script lang="ts">
	import { Modal, RadioButtons, Stepper } from '@5argon/arkham-life-ui';
	import {
		DECK_ENDS,
		impliedEnd,
		type DeckEnd,
		type DeckTrauma
	} from '$lib/campaign/decks/deck-trauma';
	import { DECK_END_LABEL } from '$lib/campaign/decks/deck-end-label';
	import * as m from '$lib/paraglide/messages.js';
	import TraumaMark from '$lib/components/campaign/TraumaMark.svelte';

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

	type EndChoice = DeckEnd | 'auto';

	const set = (patch: Partial<DeckTrauma>) => onChange({ ...trauma, ...patch });

	/** The end their trauma brings when none is picked. */
	const implied = $derived(trauma ? impliedEnd(trauma, limits.health, limits.sanity) : undefined);
	const endChoices = $derived<{ value: EndChoice; label: string }[]>([
		{
			value: 'auto',
			label: implied
				? m.archive_deck_trauma_auto_end({ end: DECK_END_LABEL[implied]() })
				: m.archive_deck_trauma_auto()
		},
		...DECK_ENDS.map((e) => ({ value: e, label: DECK_END_LABEL[e]() }))
	]);
</script>

<Modal {isOpen} {onClose} title={m.archive_deck_trauma_title({ name })} maxWidth="sm">
	<div class="flex flex-col gap-4 py-2">
		<div class="flex flex-col gap-2">
			<div class="flex items-center justify-between gap-3">
				<span class="flex items-center gap-1.5 text-sm font-semibold text-black dark:text-white">
					<TraumaMark kind="physical" />{m.investigators_trauma_physical()}
				</span>
				<Stepper
					value={trauma?.physical ?? 0}
					max={limits.health ?? undefined}
					onChange={(physical) => set({ physical })}
				/>
			</div>
			<div class="flex items-center justify-between gap-3">
				<span class="flex items-center gap-1.5 text-sm font-semibold text-black dark:text-white">
					<TraumaMark kind="mental" />{m.investigators_trauma_mental()}
				</span>
				<Stepper
					value={trauma?.mental ?? 0}
					max={limits.sanity ?? undefined}
					onChange={(mental) => set({ mental })}
				/>
			</div>
		</div>
		<RadioButtons
			vertical
			label={m.archive_deck_trauma_end()}
			choices={endChoices}
			selectedValue={trauma?.end ?? 'auto'}
			onChange={(v: EndChoice) => set({ end: v === 'auto' ? undefined : v })}
		/>
	</div>
</Modal>
