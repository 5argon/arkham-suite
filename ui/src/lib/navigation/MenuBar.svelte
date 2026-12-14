<!--
@component
An app's menu bar in one row: a title drops its menu when pressed, and while a menu is open the
others open on hover. The arrow keys move between menus and items. As tall as its parent.
-->
<script lang="ts">
	import { tick } from 'svelte';
	import { resolveLinkTarget } from '../button/link-target.js';
	import * as m from '../paraglide/messages.js';
	import { menuDisabled, type Menu, type MenuItem } from './menu.js';

	interface Prop {
		menus: Menu[];
	}
	const { menus }: Prop = $props();

	let open = $state<number | null>(null);
	/** The one title the Tab key stops at. */
	let tabStop = $state(0);
	let bar: HTMLElement | undefined = $state();

	const all = (selector: string) => [...(bar?.querySelectorAll<HTMLElement>(selector) ?? [])];
	const titles = () => all('[data-menu-title]');
	/** The open menu's items that can be picked. */
	const items = () => all('[data-menu-item]:not(:disabled)');

	async function show(index: number, focus?: 'first' | 'last') {
		tabStop = index;
		// A menu with nothing to pick stays shut; its title keeps the focus.
		if (menuDisabled(menus[index])) {
			open = null;
			if (focus) titles()[index]?.focus({ preventScroll: true });
			return;
		}
		open = index;
		if (!focus) return;
		await tick();
		items()
			.at(focus === 'first' ? 0 : -1)
			?.focus({ preventScroll: true });
	}

	function close() {
		open = null;
	}

	function pick(item: MenuItem) {
		close();
		if (typeof item.onClick === 'function') item.onClick();
	}

	/** Moves to the menu beside the current one, keeping it open if one is. */
	function step(by: 1 | -1) {
		const next = ((open ?? tabStop) + by + menus.length) % menus.length;
		if (open !== null) void show(next, 'first');
		else {
			tabStop = next;
			titles()[next]?.focus({ preventScroll: true });
		}
	}

	function focusItem(at: (current: number, count: number) => number) {
		const list = items();
		const current = list.indexOf(document.activeElement as HTMLElement);
		list[(at(current, list.length) + list.length) % list.length]?.focus({ preventScroll: true });
	}

	function handleKeydown(e: KeyboardEvent) {
		const inItems = !!(e.target as HTMLElement).closest('[data-menu-item]');
		switch (e.key) {
			case 'ArrowRight':
				step(1);
				break;
			case 'ArrowLeft':
				step(-1);
				break;
			case 'ArrowDown':
				if (inItems) focusItem((i) => i + 1);
				else void show(tabStop, 'first');
				break;
			case 'ArrowUp':
				if (inItems) focusItem((i) => i - 1);
				else void show(tabStop, 'last');
				break;
			case 'Home':
				if (!inItems) return;
				focusItem(() => 0);
				break;
			case 'End':
				if (!inItems) return;
				focusItem((_, count) => count - 1);
				break;
			case ' ':
				// A link only answers to Enter.
				if (!(e.target instanceof HTMLAnchorElement)) return;
				e.target.click();
				break;
			case 'Escape':
				if (open === null) return;
				e.stopPropagation();
				titles()[open]?.focus({ preventScroll: true });
				close();
				break;
			case 'Tab':
				close();
				return;
			default:
				return;
		}
		e.preventDefault();
	}

	function handleWindowPointerDown(e: PointerEvent) {
		if (open !== null && !bar?.contains(e.target as Node)) close();
	}

	const itemClass =
		'flex w-full cursor-pointer items-baseline px-3 py-1 text-left whitespace-nowrap outline-none hover:bg-secondary-200 focus:bg-secondary-200 dark:hover:bg-secondary-800 dark:focus:bg-secondary-800 disabled:cursor-default disabled:bg-transparent disabled:opacity-40';
</script>

{#snippet itemText(item: MenuItem)}
	<!-- The hint and the shortcut both sit at the right end, the hint first. -->
	{item.label}{#if item.hint}<span class="ml-auto pl-6 text-xs italic">{item.hint}</span
		>{/if}{#if item.shortcut}<kbd
			class={['pl-6 font-sans text-xs opacity-60', !item.hint && 'ml-auto']}>{item.shortcut}</kbd
		>{/if}
{/snippet}

<svelte:window onpointerdown={handleWindowPointerDown} />

<div
	bind:this={bar}
	role="menubar"
	tabindex="-1"
	aria-label={m.layout_menu()}
	onkeydown={handleKeydown}
	class="flex items-stretch text-sm outline-none"
>
	{#each menus as menu, i (menu.label)}
		<!-- Hover only switches menus: a touch would open one here and close it again as a press. -->
		<div
			role="none"
			class="relative flex"
			onpointerenter={(e) => {
				if (e.pointerType === 'mouse' && open !== null && open !== i && !menuDisabled(menu))
					void show(i);
			}}
		>
			<button
				type="button"
				role="menuitem"
				data-menu-title
				aria-haspopup="menu"
				aria-expanded={open === i}
				aria-disabled={menuDisabled(menu) || undefined}
				tabindex={tabStop === i ? 0 : -1}
				onfocus={() => (tabStop = i)}
				onclick={(e) => {
					// Safari doesn't focus a pressed button, and the keys work from the focus.
					e.currentTarget.focus({ preventScroll: true });
					if (open === i) close();
					// A press without a pointer: Enter or Space.
					else void show(i, e.detail === 0 ? 'first' : undefined);
				}}
				class={[
					'focus-visible:outline-secondary-500 px-2.5 focus-visible:outline-2 focus-visible:-outline-offset-2',
					menuDisabled(menu)
						? 'cursor-default opacity-40'
						: open === i
							? 'bg-secondary-200 dark:bg-secondary-800 cursor-pointer'
							: 'hover:bg-primary-400/30 dark:hover:bg-primary-700/50 cursor-pointer'
				]}
			>
				{menu.label}
			</button>
			{#if open === i}
				<div
					role="menu"
					aria-label={menu.label}
					class="border-primary-300 dark:border-primary-700 bg-primary-50 dark:bg-primary-950 text-primary-900 dark:text-primary-100 absolute top-full left-0 z-40 min-w-48 border py-1 shadow-lg"
				>
					{#each menu.items as item (item.label)}
						{@const { href, target, rel } = resolveLinkTarget(item.onClick)}
						{#if item.separated}
							<div
								role="separator"
								class="border-primary-300 dark:border-primary-700 my-1 border-t"
							></div>
						{/if}
						{#if href !== undefined && !item.disabled}
							<a
								role="menuitem"
								data-menu-item
								tabindex="-1"
								{href}
								{target}
								{rel}
								onclick={() => pick(item)}
								class={itemClass}>{@render itemText(item)}</a
							>
						{:else}
							<button
								type="button"
								role="menuitem"
								data-menu-item
								tabindex="-1"
								disabled={item.disabled}
								onclick={() => pick(item)}
								class={itemClass}>{@render itemText(item)}</button
							>
						{/if}
					{/each}
				</div>
			{/if}
		</div>
	{/each}
</div>
