<!--
@component
A typed player code with what is wrong with it: not the right shape, or already someone's in this
database. The caller checks it with `checkPlayerCode` and passes the result; null for an empty field.
-->
<script lang="ts">
	import { TextInput } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import type { PlayerCodeCheck } from '$lib/database/document';

	interface Props {
		value: string;
		label: string;
		placeholder?: string;
		check: PlayerCodeCheck | null;
		/** Shown under a usable code that differs from `current`. */
		changeNote?: string;
		current?: string;
	}
	let { value = $bindable(), label, placeholder, check, changeNote, current }: Props = $props();

	const problem = $derived.by(() => {
		if (!check || check.ok) return null;
		if (check.reason === 'invalid') return m.players_code_invalid();
		const { kind, name } = check.holder;
		if (kind === 'group') return m.players_code_taken_group({ name });
		if (kind === 'guest') return m.players_code_taken_guest({ name });
		return m.players_code_taken_player({ name });
	});
	const changed = $derived(!!check?.ok && current !== undefined && check.playerCode !== current);
</script>

<div>
	<TextInput {label} bind:value {placeholder} />
	{#if problem}
		<p class="mt-1 text-xs text-red-600 dark:text-red-400">{problem}</p>
	{:else if changed && changeNote}
		<p class="text-primary-600 dark:text-primary-300 mt-1 text-xs">{changeNote}</p>
	{/if}
</div>
