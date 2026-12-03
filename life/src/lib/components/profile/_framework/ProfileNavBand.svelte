<!-- @component The band at the top of every profile page: who the profile is (a play group with its members), where this page sits, and the pages one step away. Tinted apart from the widgets below. The first row sticks under the title bar; once the pages one step away have scrolled under it, it turns solid and offers a way back up to them. -->
<script lang="ts">
	import { CardCircle, FaIcon, FaIconType, UserDisplay } from '@5argon/arkham-life-ui';
	import { onMount } from 'svelte';
	import { cardByCode } from '$lib/card-data';
	import CampaignSquare from '$lib/components/campaign/CampaignSquare.svelte';
	import HoverTip from '../_primitives/HoverTip.svelte';
	import { HoverTipState } from '../_primitives/hover-tip.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import type { ProfileSubject } from '$lib/profile/profile-types';
	import type { Crumb, NavGroup } from './profile-nav';

	let {
		subject,
		base,
		crumbs,
		groups = [],
		current
	}: {
		subject: ProfileSubject;
		base: string;
		crumbs: Crumb[];
		groups?: NavGroup[];
		/** The current page's path; the link to it is highlighted. */
		current: string;
	} = $props();

	const name = $derived(subject.name || m.common_unknown_profile());

	let bar = $state<HTMLElement>();
	let end = $state<HTMLElement>();
	/** The band has scrolled under its sticky row. */
	let scrolled = $state(false);
	function check() {
		if (bar && end)
			scrolled = end.getBoundingClientRect().top < bar.getBoundingClientRect().bottom - 1;
	}
	onMount(check);

	/** The sticky row's height, for the page's anchors to stop below it. */
	function tellHeight(node: HTMLElement) {
		const observer = new ResizeObserver(() =>
			node.parentElement?.style.setProperty('--band-height', `${node.offsetHeight}px`)
		);
		observer.observe(node);
		return () => observer.disconnect();
	}
	const tip = new HoverTipState();
	const isCurrent = (href: string) => href === current.replace(/\/$/, '');

	const crumbLink =
		'rounded-md px-1.5 py-0.5 text-primary-600 dark:text-primary-300 hover:bg-white/70 hover:text-black dark:hover:bg-primary-950/50 dark:hover:text-white';
	const pill =
		'rounded-full border px-3 py-1 text-sm leading-tight whitespace-nowrap border-primary-300 bg-white/70 hover:border-secondary-500 dark:border-primary-600 dark:bg-primary-950/40 dark:hover:border-secondary-400';
	const pillCurrent =
		'rounded-full border px-3 py-1 text-sm leading-tight whitespace-nowrap border-secondary-500 bg-secondary-500 font-semibold text-white dark:border-secondary-500 dark:bg-secondary-600';
	const card =
		'block rounded-lg border px-3 py-2 border-primary-300 bg-white/70 hover:border-secondary-500 dark:border-primary-600 dark:bg-primary-950/40 dark:hover:border-secondary-400';
</script>

<svelte:window onscroll={check} onresize={check} />

<!-- Siblings rather than one box: a sticky element only stays stuck inside its parent. -->
<nav
	bind:this={bar}
	{@attach tellHeight}
	aria-label={m.framework_page_nav_label()}
	class="sticky top-(--header-height) z-30 flex items-center gap-2 border px-3 py-2.5 sm:px-4 {scrolled
		? 'bg-primary-100 dark:bg-primary-900 border-primary-300 dark:border-primary-700 rounded-b-xl border-t-transparent shadow-md'
		: `bg-primary-200/50 dark:bg-primary-800/50 border-primary-300/70 dark:border-primary-700/70 ${groups.length ? 'rounded-t-xl' : 'rounded-xl'}`}"
>
	<ol class="flex min-w-0 flex-1 flex-wrap items-center gap-x-1 gap-y-1 text-sm">
		<li>
			{#if crumbs.length}
				<a href={base} class="{crumbLink} flex items-center font-semibold">
					{@render identity(false)}
				</a>
			{:else}
				<span
					aria-current="page"
					class="flex items-center px-1.5 py-0.5 font-semibold text-black dark:text-white"
				>
					{@render identity(true)}
				</span>
			{/if}
		</li>
		{#each crumbs as crumb, i (crumb.href)}
			<li aria-hidden="true" class="text-primary-400 dark:text-primary-500">›</li>
			<li>
				{#if i === crumbs.length - 1}
					<span aria-current="page" class="px-1.5 py-0.5 font-semibold text-black dark:text-white"
						>{crumb.label}</span
					>
				{:else}
					<a href={crumb.href} class={crumbLink}>{crumb.label}</a>
				{/if}
			</li>
		{/each}
	</ol>
	{#if scrolled}
		<!-- The arrow alone on a phone, so the crumbs keep their line. -->
		<button
			type="button"
			aria-label={m.framework_page_back_to_top()}
			onclick={() => window.scrollTo({ top: 0 })}
			class="{pill} text-primary-700 dark:text-primary-200 flex shrink-0 cursor-pointer items-center gap-1.5"
		>
			<FaIcon icon={FaIconType.ArrowUp} />
			<span class="hidden sm:inline">{m.framework_page_back_to_top()}</span>
		</button>
	{/if}
</nav>

{#if groups.length}
	<div
		class="bg-primary-200/50 dark:bg-primary-800/50 border-primary-300/70 dark:border-primary-700/70 space-y-2 rounded-b-xl border border-t-0 px-3 py-2.5 sm:px-4"
	>
		{#each groups as group, gi (gi)}
			<div class="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
				{#if group.title}
					<span
						class="text-primary-500 dark:text-primary-400 shrink-0 text-xs font-semibold tracking-wide uppercase sm:w-28"
						>{group.title}</span
					>
				{/if}
				{#if group.links.every((l) => l.campaignCode)}
					<ul class="flex flex-wrap gap-2">
						{#each group.links as link (link.href)}
							<li>
								<a
									href={link.href}
									aria-label={link.label}
									aria-current={isCurrent(link.href) ? 'page' : undefined}
									class="block size-12 overflow-hidden rounded {isCurrent(link.href)
										? 'ring-secondary-500 ring-offset-primary-100 dark:ring-offset-primary-800 ring-2 ring-offset-2'
										: 'ring-primary-500/70 hover:ring-secondary-500 dark:ring-primary-600 ring-1'}"
									onmouseenter={(e) => tip.showText(link.label, e)}
									onmouseleave={tip.hide}
								>
									<CampaignSquare campaignCode={link.campaignCode ?? ''} compact />
								</a>
							</li>
						{/each}
					</ul>
				{:else if group.large}
					<ul class="grid min-w-0 flex-1 grid-cols-2 gap-2 sm:grid-cols-4">
						{#each group.links as link (link.href)}
							<li>
								<a href={link.href} class={card}>
									<span class="block truncate font-semibold text-black dark:text-white"
										>{link.label}</span
									>
								</a>
							</li>
						{/each}
					</ul>
				{:else}
					<ul class="flex flex-wrap gap-1.5">
						{#each group.links as link (link.href)}
							<li>
								{#if isCurrent(link.href)}
									<span aria-current="page" class="{pillCurrent} inline-block">{link.label}</span>
								{:else}
									<a
										href={link.href}
										class="{pill} {link.tone ?? 'text-black dark:text-white'} inline-block"
										>{link.label}</a
									>
								{/if}
							</li>
						{/each}
					</ul>
				{/if}
			</div>
		{/each}
	</div>
{/if}
<!-- Where the band ends: once it passes under the sticky row, the row offers a way back up. -->
<div bind:this={end} class="mb-6"></div>
<HoverTip {tip} />

<!-- A group's members follow its name: with their names on the group's home page, as avatars in
     the breadcrumb of its other pages. -->
{#snippet identity(home: boolean)}
	{#if subject.kind === 'group'}
		<span class="flex flex-wrap items-center gap-x-3 gap-y-1.5">
			<span>{name}</span>
			{#if subject.members.length}
				<span class="flex flex-wrap items-center {home ? 'gap-x-3 gap-y-1' : 'gap-1'}">
					{#each subject.members as member, i (i)}
						{@const card = member.iconCardCode ? (cardByCode(member.iconCardCode) ?? null) : null}
						{#if home}
							<UserDisplay username={member.name} {card} size="sm" />
						{:else if card}
							<span title={member.name} class="flex"><CardCircle {card} size="xs" /></span>
						{:else}
							<span class="text-xs font-normal">{member.name}</span>
						{/if}
					{/each}
				</span>
			{/if}
		</span>
	{:else}
		<UserDisplay
			username={name}
			card={subject.iconCardCode ? (cardByCode(subject.iconCardCode) ?? null) : null}
			size="sm"
		/>
	{/if}
{/snippet}
