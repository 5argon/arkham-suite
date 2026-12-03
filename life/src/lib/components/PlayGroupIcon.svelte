<!-- @component The mark of a play group, in front of its name where a player has a portrait. Hovers to say so. -->
<script lang="ts">
	import { FaIcon, FaIconType } from '@5argon/arkham-life-ui';
	import HoverTip from '$lib/components/profile/_primitives/HoverTip.svelte';
	import { HoverTipState } from '$lib/components/profile/_primitives/hover-tip.svelte';
	import * as m from '$lib/paraglide/messages.js';

	let {
		size = 'sm',
		inherit = false
	}: {
		/** As wide as a portrait of that size. */
		size?: 'xs' | 'sm';
		/** In the colour of the text around it. */
		inherit?: boolean;
	} = $props();

	const tip = new HoverTipState();
</script>

<span
	role="img"
	aria-label={m.common_play_group()}
	class="inline-flex shrink-0 items-center justify-center {inherit
		? ''
		: 'text-primary-600 dark:text-primary-300'} {size === 'xs'
		? 'size-5.5 text-sm'
		: 'size-8 text-xl'}"
	onmouseenter={(e) => tip.showText(m.common_play_group(), e)}
	onmouseleave={tip.hide}
>
	<FaIcon icon={FaIconType.PlayGroup} />
</span>
<HoverTip {tip} />
