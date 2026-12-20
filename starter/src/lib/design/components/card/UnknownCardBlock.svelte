<script lang="ts">
	import CardBlock from './CardBlock.svelte';

	interface Prop {
		cardId: string;
	}
	const { cardId }: Prop = $props();
</script>

<CardBlock {cardId} small={true} />
