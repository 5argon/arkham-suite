<script lang="ts">
	import HeaderBar from '$lib/layout/HeaderBar.svelte';
	import type { Menu } from '$lib/navigation/menu';

	const menus: Menu[] = [
		{
			label: 'File',
			items: [
				{ label: 'Save…', onClick: () => {} },
				{ label: 'Load…', onClick: () => {}, disabled: true },
				{ label: 'Manage', onClick: '/', separated: true }
			]
		},
		{ label: 'Help', items: [{ label: 'About', onClick: '/' }] }
	];
</script>

<HeaderBar siteName="arkham.life" />
<div class="my-8"></div>
<HeaderBar siteName="arkham.life" {menus} />
