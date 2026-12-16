<script lang="ts">
	import { CardClass } from '@5argon/arkham-kohaku';
	import clsx from 'clsx';
	interface Prop {
		cardClass: CardClass;
		/** `md` (the default) fits a line of small text; `lg` stands beside a heading. */
		size?: 'md' | 'lg';
	}
	const { cardClass, size = 'md' }: Prop = $props();
	const sizeControlClass: string = $derived.by(() => {
		switch (cardClass) {
			case CardClass.Guardian:
			case CardClass.Seeker:
			case CardClass.Rogue:
			case CardClass.Mystic:
				return size === 'lg' ? 'h-6' : 'h-4';
			case CardClass.Survivor:
				return size === 'lg' ? 'w-6' : 'w-4';
			default:
				return '';
		}
	});
	/** Each class's graphic in `static/image/icon/class/`; Neutral has none. */
	const iconPath = $derived(`/image/icon/class/${cardClass}.webp`);
</script>

{#if cardClass !== CardClass.Neutral}
	<i
		class={clsx(
			'flex select-none items-center justify-center',
			size === 'lg' ? 'h-6 w-6' : 'h-4 w-4'
		)}
	>
		<img
			src={iconPath}
			alt={cardClass}
			class={clsx('object-cover object-center', sizeControlClass)}
		/>
	</i>
{/if}
