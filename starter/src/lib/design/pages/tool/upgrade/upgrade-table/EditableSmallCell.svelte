<script lang="ts">
	import { InlineTextBox } from '@5argon/arkham-life-ui';

	interface Props {
		currentText: string;
		onChange?: (n: string) => void;
	}

	let { currentText, onChange = () => {} }: Props = $props();

	function inputChangedHandler(e: Event & { currentTarget: HTMLInputElement }) {
		onChange(e.currentTarget.value);
	}
</script>

<span>
	<InlineTextBox
		bind:value={currentText}
		align="center"
		class="w-6 text-xs"
		onchange={inputChangedHandler}
	/>
</span>
