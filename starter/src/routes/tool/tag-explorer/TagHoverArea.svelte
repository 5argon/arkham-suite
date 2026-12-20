<!--
@component
Shows what a tag, compound tag or prefix means while the pointer is on it, or it has the focus: anything
inside with a `data-tag`, its name.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cardTagIcons, FaIcon, HoverTooltip } from '@5argon/arkham-life-ui';
	import { afterNavigate } from '$app/navigation';
	import { countsInWords, countsOfName, kindName, kindOf } from '$lib/tag-explorer';
	import type { TagTexts } from '$lib/tag-text';
	import TagText from './TagText.svelte';

	interface Prop {
		texts: TagTexts;
		children: Snippet;
	}
	const { texts, children }: Prop = $props();

	let hovered = $state<HTMLElement | null>(null);
	const name = $derived(hovered?.dataset.tag ?? '');
	const about = $derived(texts.of(name));
	/** A chip narrowed by parameters counts only those cards. */
	const counts = $derived(hovered?.dataset.tagCount ?? countsInWords(countsOfName(name)));

	const tagAt = (target: EventTarget | null): HTMLElement | null =>
		target instanceof Element ? target.closest<HTMLElement>('[data-tag]') : null;

	function show(event: PointerEvent) {
		if (event.pointerType !== 'touch') hovered = tagAt(event.target);
	}

	function showFocused({ target }: FocusEvent) {
		hovered = target instanceof Element && target.matches(':focus-visible') ? tagAt(target) : null;
	}

	const hide = () => (hovered = null);
	afterNavigate(hide);
</script>

<div
	onclickcapture={hide}
	onfocusin={showFocused}
	onfocusout={hide}
	onpointerleave={hide}
	onpointerover={show}
	role="presentation"
>
	{@render children()}
</div>

<HoverTooltip referenceElement={hovered} visible={hovered !== null && about !== undefined}>
	<div class="text-primary-900 dark:text-primary-100 max-w-80 py-2 text-sm">
		<p class="font-semibold wrap-anywhere">
			<FaIcon duotone icon={cardTagIcons[kindOf(name)]} />
			{name}
		</p>
		<p class="text-primary-700 dark:text-primary-300 mb-1 text-xs">
			{kindName(name)} · {counts}
		</p>
		{#if about}<TagText markdown={about.short} />{/if}
	</div>
</HoverTooltip>
