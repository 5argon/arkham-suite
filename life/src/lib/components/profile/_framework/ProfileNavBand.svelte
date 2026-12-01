<!-- @component The band at the top of every profile page: who the profile is (a play group with its members), where this page sits, and the pages one step away. Tinted apart from the widgets below. -->
<script lang="ts">
	import { CardCircle, UserDisplay } from '@5argon/arkham-life-ui';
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

<nav
	aria-label={m.framework_page_nav_label()}
	class="bg-primary-200/50 dark:bg-primary-800/50 ring-primary-300/70 dark:ring-primary-700/70 mb-6 rounded-xl px-3 py-2.5 ring-1 sm:px-4"
>
	<ol class="flex flex-wrap items-center gap-x-1 gap-y-1 text-sm">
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

	{#if groups.length}
		<div class="border-primary-300/70 dark:border-primary-700/70 mt-2.5 space-y-2 border-t pt-2.5">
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
					{:else if group.links.some((l) => l.detail)}
						<ul class="grid min-w-0 flex-1 grid-cols-2 gap-2 sm:grid-cols-4">
							{#each group.links as link (link.href)}
								<li>
									<a href={link.href} class={card}>
										<span class="block truncate font-semibold text-black dark:text-white"
											>{link.label}</span
										>
										<span class="text-primary-500 dark:text-primary-400 block text-xs leading-snug"
											>{link.detail}</span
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
	<HoverTip {tip} />
</nav>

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
