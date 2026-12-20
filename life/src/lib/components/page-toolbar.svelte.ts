import { onMount, type Snippet } from 'svelte';

let current = $state<Snippet | null>(null);

/** The tools the current page shows in the title bar, read by the root layout. */
export const pageToolbar = {
	get snippet(): Snippet | null {
		return current;
	}
};

/** Shows `tools` in the title bar while the calling component is mounted. Call during init. */
export function usePageToolbar(tools: Snippet): void {
	onMount(() => {
		current = tools;
		return () => {
			if (current === tools) current = null;
		};
	});
}
