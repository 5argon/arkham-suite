<!-- @component A locked modal for work the page waits on: a spinner beside what is being done. Nothing can be pressed until the parent closes it, when the work is done. Await `waitModalShown()` after opening it, before work that holds the page. -->
<script module lang="ts">
	/** The modal's fade in, plus a frame. */
	const FADE_IN_MS = 220;

	/** Resolves once a just-opened wait modal is fully shown, so work that holds the page starts
	 *  after it, not while it is still fading in. */
	export const waitModalShown = (): Promise<void> =>
		new Promise((shown) => requestAnimationFrame(() => setTimeout(shown, FADE_IN_MS)));
</script>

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
