<!-- @component Who an imported player becomes, as a button that opens the picker. -->
<script lang="ts">
	import { FaIcon, FaIconType, UserDisplay } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode } from '$lib/card-data';
	import { Chip } from '$lib/components/profile/_primitives';
	import type { ImportTarget } from './share-import';

	interface Props {
		target: ImportTarget;
		/** Names the button for screen readers, e.g. "Who Mommam becomes". */
		label: string;
		onclick: () => void;
		/** One slim line, for a record's own list. */
		compact?: boolean;
	}
	let { target, label, onclick, compact = false }: Props = $props();

	const kindLabel = $derived(
		target.kind === 'player'
			? m.archive_import_kind_player()
			: target.kind === 'guest'
				? m.archive_import_kind_guest()
				: m.archive_import_kind_new()
	);
</script>

<button
	type="button"
	aria-label={label}
	class={[
		'border-primary-300 dark:border-primary-600 hover:bg-primary-100 dark:hover:bg-primary-800 flex max-w-full min-w-0 items-center gap-2 rounded border bg-white/50 px-2 text-left shadow-sm dark:bg-black/20',
		compact ? 'w-60 py-0.5' : 'w-72 py-1'
	]}
	{onclick}
>
	<span class="min-w-0 flex-1">
		<UserDisplay username={target.name} card={cardByCode(target.iconCardCode) ?? null} size="sm" />
	</span>
	<span class="flex shrink-0 flex-col items-end gap-0.5">
		<Chip
			class={target.kind === 'player'
				? 'bg-secondary-200 text-secondary-900 dark:bg-secondary-800 dark:text-secondary-100'
				: 'bg-primary-200 dark:bg-primary-700 text-primary-700 dark:text-primary-200'}
		>
			{kindLabel}
		</Chip>
		{#if !compact && target.sameCode && target.kind !== 'new'}
			<span class="text-primary-500 dark:text-primary-400 text-[0.65rem]"
				>{m.archive_import_same_code()}</span
			>
		{/if}
	</span>
	<span class="text-primary-500 dark:text-primary-400 shrink-0 text-xs" aria-hidden="true">
		<FaIcon icon={FaIconType.Dropdown} />
	</span>
</button>
