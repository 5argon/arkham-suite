<!-- @component A locked modal for work the page waits on: a spinner beside what is being done. Nothing can be pressed until the parent closes it, when the work is done. -->
<script lang="ts">
	import { Modal } from '@5argon/arkham-life-ui';
	import Spinner from './Spinner.svelte';

	let { isOpen, title, message }: { isOpen: boolean; title: string; message: string } = $props();
</script>

<Modal {isOpen} onClose={() => {}} locked {title} maxWidth="sm">
	<p class="flex items-center gap-3 py-2 text-black dark:text-white">
		<Spinner />
		{message}
	</p>
</Modal>
