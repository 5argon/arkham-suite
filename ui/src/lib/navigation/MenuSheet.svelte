<!--
@component
An app's menus behind one button, for a screen too narrow for a MenuBar. Pressing it unrolls every
menu over the page, from the bottom of the nearest positioned parent, which must be at the top of
the screen.
-->
<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { resolveLinkTarget } from '../button/link-target.js';
	import * as m from '../paraglide/messages.js';
	import { lockPageScroll } from '../utility/scroll-lock.js';
	import { menuDisabled, type Menu, type MenuItem } from './menu.js';

	interface Prop {
		menus: Menu[];
	}
	const { menus }: Prop = $props();
	const id = $props.id();

	let open = $state(false);
	let button: HTMLButtonElement | undefined = $state();

	function close() {
		open = false;
	}
	afterNavigate(close);

	function pick(item: MenuItem) {
		close();
		if (typeof item.onClick === 'function') item.onClick();
	}

	function handleKeydown(e: KeyboardEvent) {
		if (!open || e.key !== 'Escape') return;
		close();
		button?.focus({ preventScroll: true });
	}

	const itemClass =
		'flex w-full cursor-pointer items-baseline px-6 py-2 text-left text-sm active:bg-secondary-200 dark:active:bg-secondary-800 disabled:cursor-default disabled:opacity-40';
</script>

{#snippet itemText(item: MenuItem)}
	<!-- The hint and the shortcut both sit at the right end, the hint first. -->
	{item.label}{#if item.hint}<span class="ml-auto pl-6 text-xs italic">{item.hint}</span
		>{/if}{#if item.shortcut}<kbd
			class={['pl-6 font-sans text-xs opacity-60', !item.hint && 'ml-auto']}>{item.shortcut}</kbd
		>{/if}
{/snippet}

<svelte:window onkeydown={handleKeydown} />

<button
	bind:this={button}
	type="button"
	aria-label={m.layout_menu()}
	aria-expanded={open}
	aria-controls={id}
	onclick={() => (open = !open)}
	class={[
		'flex w-10 cursor-pointer items-center justify-center',
		open && 'bg-secondary-200 dark:bg-secondary-800'
	]}
>
	<svg
		xmlns="http://www.w3.org/2000/svg"
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		aria-hidden="true"
	>
		{#if open}
			<path d="M6 6l12 12M18 6L6 18"></path>
		{:else}
			<path d="M4 6h16M4 12h16M4 18h16"></path>
		{/if}
	</svg>
</button>

{#if open}
	<!-- Escape and the button close it without a pointer. -->
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<div
		{id}
		class="absolute inset-x-0 top-full z-40 h-[calc(100dvh-var(--header-height))] bg-black/50"
		{@attach lockPageScroll}
		onclick={(e) => {
			if (e.target === e.currentTarget) close();
		}}
	>
		<nav
			aria-label={m.layout_menu()}
			class="bg-primary-50 dark:bg-primary-950 text-primary-900 dark:text-primary-100 max-h-full overflow-y-auto overscroll-contain pb-3 shadow-xl"
		>
			{#each menus as menu (menu.label)}
				<section>
					<h2
						class={[
							'text-secondary-700 dark:text-secondary-400 border-primary-300/60 dark:border-primary-700/60 px-3 pt-2 pb-0.5 text-xs font-semibold [section+section>&]:mt-1 [section+section>&]:border-t',
							menuDisabled(menu) && 'opacity-40'
						]}
					>
						{menu.label}
					</h2>
					<ul>
						{#each menu.items as item (item.label)}
							{@const { href, target, rel } = resolveLinkTarget(item.onClick)}
							<li>
								{#if href !== undefined && !item.disabled}
									<a {href} {target} {rel} onclick={() => pick(item)} class={itemClass}
										>{@render itemText(item)}</a
									>
								{:else}
									<button
										type="button"
										disabled={item.disabled}
										onclick={() => pick(item)}
										class={itemClass}>{@render itemText(item)}</button
									>
								{/if}
							</li>
						{/each}
					</ul>
				</section>
			{/each}
		</nav>
	</div>
{/if}
