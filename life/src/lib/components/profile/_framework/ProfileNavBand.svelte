<!-- @component The band at the top of every profile page: who the profile is (a play group with its members) and whose sub-profile, where this page sits, a switch between the profile and its sub-profiles, and the pages one step away. Tinted apart from the widgets below. The first row sticks under the title bar, solid from then on; once the pages one step away have scrolled behind it, it offers the page's contents: every widget to jump to, and the way back up. -->
<script lang="ts">
	import { ArkhamIcon } from '@5argon/arkham-icon';
	import { CardCircle, CardStrip, FaIcon, FaIconType, Modal } from '@5argon/arkham-life-ui';
	import { onMount, tick, type Snippet } from 'svelte';
	import { cardByCode } from '$lib/card-data';
	import SubjectName from '$lib/components/SubjectName.svelte';
	import SubjectNames from '$lib/components/SubjectNames.svelte';
	import CampaignSquare from '$lib/components/campaign/CampaignSquare.svelte';
	import StandaloneSquare from '$lib/components/campaign/StandaloneSquare.svelte';
	import MlaSeasonSquare from '$lib/components/campaign/MlaSeasonSquare.svelte';
	import ComingSoon from '$lib/components/ComingSoon.svelte';
	import HoverTip from '../_primitives/HoverTip.svelte';
	import { HoverTipState } from '../_primitives/hover-tip.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import type { ProfileSubject } from '$lib/profile/profile-types';
	import type { SwitchableProfile } from './profile-context';
	import type { Crumb, LabelIcon, NavGroup } from './profile-nav';
	import ProfileChooser from './ProfileChooser.svelte';
	import ProfileSwitch from './ProfileSwitch.svelte';
	import {
		PROFILE_BUTTONS,
		ProfileSwitching,
		SWITCH_SQUARE,
		SWITCH_SQUARE_COMPACT
	} from './profile-switching.svelte';

	let {
		subject,
		base,
		profiles = [],
		host = null,
		solo = null,
		crumbs,
		groups = [],
		chooser,
		current
	}: {
		subject: ProfileSubject;
		base: string;
		/** The profile and its sub-profiles; empty when it has none. */
		profiles?: SwitchableProfile[];
		/** The profile this one is a sub-profile of. */
		host?: SwitchableProfile | null;
		/** The switch to and from the player's solo play view, when they have one. */
		solo?: { on: boolean; other: string } | null;
		crumbs: Crumb[];
		groups?: NavGroup[];
		/** What a group's button opens in a modal; gets what closes it. */
		chooser?: Snippet<[() => void]>;
		/** The current page's path; the link to it is highlighted. */
		current: string;
	} = $props();

	let start = $state<HTMLElement>();
	let bar = $state<HTMLElement>();
	let end = $state<HTMLElement>();
	/** The sticky row has stuck, and what is under it scrolls behind it. */
	let stuck = $state(false);
	/** The whole band has scrolled behind its sticky row. */
	let scrolled = $state(false);
	function check() {
		if (!start || !bar || !end) return;
		const row = bar.getBoundingClientRect();
		stuck = row.top - start.getBoundingClientRect().bottom > 1;
		scrolled = end.getBoundingClientRect().top < row.bottom - 1;
	}
	onMount(check);

	/** The page's widgets while its contents are open, read off the page when asked. */
	let contents = $state<{ id: string; title: string }[] | null>(null);
	function openContents() {
		contents = [...document.querySelectorAll<HTMLElement>('section[data-widget-title][id]')].map(
			(s) => ({ id: s.id, title: s.dataset.widgetTitle ?? '' })
		);
	}
	/** Closes the contents, then goes to a widget, or to the top without one. */
	async function goTo(id: string | null) {
		contents = null;
		await tick();
		if (id === null) window.scrollTo({ top: 0 });
		else {
			document.getElementById(id)?.scrollIntoView({ block: 'start' });
			history.replaceState(history.state, '', `#${id}`);
		}
	}

	/** The title of the chooser while it is open. */
	let choosing = $state<string | null>(null);
	const switching = new ProfileSwitching(() => bar);
	/** The switch is a button per profile, which needs a line of its own on a phone. */
	const wideSwitch = $derived(profiles.length > 0 && profiles.length <= PROFILE_BUTTONS);
	/** Something sits beside the crumbs to switch with: the profiles, or the solo play view. */
	const switches = $derived(profiles.length > 0 || !!solo);
	/** The same page in the other view. */
	const soloHref = $derived(solo ? solo.other + current.slice(base.length) : '');

	/** The sticky row's height, for the page's anchors to stop below it. */
	function tellHeight(node: HTMLElement) {
		const observer = new ResizeObserver(() =>
			node.parentElement?.style.setProperty('--band-height', `${node.offsetHeight}px`)
		);
		observer.observe(node);
		return () => observer.disconnect();
	}
	const tip = new HoverTipState();
	/** Stuck on a phone, the row keeps only where the page is: the profile's name and the crumbs before
	 *  the last are at the top of the page, where the band is whole. */
	const hiddenStuck = $derived(stuck ? 'max-sm:hidden' : '');
	/** On a page under the profile's home, the profile's name too. */
	const hiddenStuckUnder = $derived(stuck && crumbs.length ? 'max-sm:hidden' : '');
	const isCurrent = (href: string) => href === current.replace(/\/$/, '');

	const groupRow = 'flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3';
	const groupTitle =
		'text-primary-500 dark:text-primary-400 shrink-0 text-xs font-semibold tracking-wide uppercase sm:w-36';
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

<!-- Where the sticky row begins before it sticks. -->
<div bind:this={start}></div>
<!-- Siblings rather than one box: a sticky element only stays stuck inside its parent. -->
<nav
	bind:this={bar}
	{@attach tellHeight}
	aria-label={m.framework_page_nav_label()}
	class="sticky top-(--header-height) z-30 flex flex-wrap items-center gap-x-2 gap-y-1 border px-3 py-1.5 sm:px-4 {stuck
		? 'bg-primary-100 dark:bg-primary-900 border-primary-300 dark:border-primary-700 rounded-b-xl border-t-transparent shadow-md'
		: `bg-primary-200/50 dark:bg-primary-800/50 border-primary-300/70 dark:border-primary-700/70 ${groups.length ? 'rounded-t-xl' : 'rounded-xl'}`}"
>
	<!-- One line, with whose sub-profile it is in front. On a phone a wide switch takes a line of its
	     own above it. -->
	<ol
		class="flex min-w-0 flex-wrap items-center gap-x-1 gap-y-0.5 text-sm {stuck
			? 'min-h-7'
			: 'min-h-10'} {wideSwitch ? 'order-last basis-full sm:order-none sm:flex-1' : 'flex-1'}"
	>
		{#if host}
			<li class="flex items-center gap-1 pl-1.5 text-xs {hiddenStuck}">
				<span class="text-secondary-700 dark:text-secondary-300 font-semibold"
					>{m.framework_page_sub_profile_of()}</span
				>
				<a href={host.base} class="min-w-0 hover:opacity-70">
					<SubjectName subject={host.subject} size="xs" />
				</a>
			</li>
			<li
				aria-hidden="true"
				class="bg-primary-400/60 dark:bg-primary-500/60 mx-1.5 h-6 w-px {hiddenStuck}"
			></li>
		{/if}
		<li class={hiddenStuckUnder}>
			{#if crumbs.length}
				<a href={base} class="{crumbLink} flex items-center font-semibold">
					{@render identity()}
				</a>
			{:else}
				<span
					aria-current="page"
					class="flex items-center px-1.5 py-0.5 font-semibold text-black dark:text-white"
				>
					{@render identity()}
				</span>
			{/if}
		</li>
		{#if stuck && crumbs.length}
			<!-- Stuck on a phone: the way here in small text above the page it leads to. -->
			<li
				class="text-primary-500 dark:text-primary-400 hidden basis-full truncate px-1.5 text-[0.65rem] leading-tight max-sm:block"
			>
				<a href={base} class="hover:underline">{subject.name}</a>
				{#each crumbs.slice(0, -1) as crumb (crumb.href)}
					<span aria-hidden="true">{' › '}</span><a href={crumb.href} class="hover:underline"
						>{crumb.label}</a
					>
				{/each}
				<span aria-hidden="true">{' ›'}</span>
			</li>
		{/if}
		{#each crumbs as crumb, i (crumb.href)}
			<li aria-hidden="true" class="text-primary-400 dark:text-primary-500 {hiddenStuck}">›</li>
			<li class={i === crumbs.length - 1 ? '' : hiddenStuck}>
				{#if i === crumbs.length - 1}
					<span aria-current="page" class="px-1.5 py-0.5 font-semibold text-black dark:text-white"
						>{@render linkLabel(crumb.label, crumb.icon, crumb.card)}</span
					>
				{:else}
					<a href={crumb.href} class={crumbLink}
						>{@render linkLabel(crumb.label, crumb.icon, crumb.card)}</a
					>
				{/if}
			</li>
		{/each}
	</ol>
	{#if switches || scrolled}
		<div
			class="flex max-w-full items-stretch gap-2 {wideSwitch
				? 'basis-full justify-between sm:basis-auto'
				: 'shrink-0'}"
		>
			{#if profiles.length}
				<ProfileSwitch {profiles} {base} {switching} compact={stuck} />
			{/if}
			{#if solo}
				<a
					href={soloHref}
					data-sveltekit-reset="false"
					data-sveltekit-replacestate
					aria-label={m.framework_page_solo()}
					aria-current={solo.on ? 'true' : undefined}
					onclick={(e) => {
						tip.hide();
						switching.start();
						(e.currentTarget as HTMLElement).blur();
					}}
					onmouseenter={(e) =>
						tip.showText(solo.on ? m.framework_page_solo_on() : m.framework_page_solo_off(), e)}
					onmouseleave={tip.hide}
					class="flex shrink-0 items-center justify-center gap-0.5 border px-3 font-medium {stuck
						? 'min-h-7 rounded-lg text-xs'
						: 'min-h-9 rounded-xl text-sm'} {solo.on
						? 'border-secondary-500 bg-secondary-500 dark:bg-secondary-600 text-white'
						: 'border-primary-300 dark:border-primary-600 dark:bg-primary-950/40 hover:border-secondary-500 dark:hover:border-secondary-400 bg-white/70 text-black dark:text-white'}"
					><span class="tabular-nums">1</span><ArkhamIcon icon="[per_investigator]" /></a
				>
			{/if}
			{#if scrolled}
				<!-- The icon alone on a phone and beside a switch, so the crumbs keep their line. -->
				<button
					type="button"
					aria-haspopup="dialog"
					aria-label={m.framework_page_contents()}
					onclick={openContents}
					class="{switches
						? stuck
							? SWITCH_SQUARE_COMPACT
							: SWITCH_SQUARE
						: stuck
							? 'border-primary-300 dark:border-primary-600 dark:bg-primary-950/40 hover:border-secondary-500 dark:hover:border-secondary-400 rounded-full border bg-white/70 px-2.5 py-0.5 text-xs leading-tight whitespace-nowrap'
							: pill} text-primary-700 dark:text-primary-200 flex shrink-0 cursor-pointer items-center justify-center gap-1.5"
				>
					<FaIcon icon={FaIconType.Contents} />
					<span class="hidden {switches ? '' : 'sm:inline'}">{m.framework_page_contents()}</span>
				</button>
			{/if}
		</div>
	{/if}
</nav>

{#if groups.length}
	<div
		class="bg-primary-200/50 dark:bg-primary-800/50 border-primary-300/70 dark:border-primary-700/70 space-y-2 rounded-b-xl border border-t-0 px-3 py-2.5 sm:px-4"
	>
		{#if subject.members.length && !crumbs.length}
			<div class={groupRow}>
				<span class={groupTitle}>{m.players_group_members()}</span>
				<SubjectNames subjects={subject.members.map((x) => ({ ...x, kind: 'player' as const }))} />
			</div>
		{/if}
		{#each groups as group, gi (gi)}
			<div class={groupRow}>
				{#if group.title}
					<span class={groupTitle}>{group.title}</span>
				{/if}
				{#if group.choose}
					<button
						type="button"
						aria-haspopup="dialog"
						onclick={() => (choosing = group.choose?.title ?? null)}
						class="{group.choose.current ? pillCurrent : pill} {group.choose.current
							? ''
							: 'text-black dark:text-white'} flex cursor-pointer items-center gap-1.5 self-start"
					>
						<FaIcon icon={FaIconType.Magnify} />
						{@render linkLabel(group.choose.label, undefined, group.choose.card)}
					</button>
				{:else if group.links.every((l) => l.campaignCode || l.standalone || l.mlaSeason)}
					<ul class="flex flex-wrap gap-2">
						{#each group.links as link (link.href + link.label)}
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
									{#if link.mlaSeason}
										<MlaSeasonSquare season={link.mlaSeason} />
									{:else if link.standalone}
										<StandaloneSquare
											catalogue={link.standalone.catalogue}
											scenario={link.standalone.scenario}
											compact
										/>
									{:else}
										<CampaignSquare campaignCode={link.campaignCode ?? ''} compact />
									{/if}
								</a>
							</li>
						{/each}
					</ul>
				{:else if group.large}
					<ul class="grid min-w-0 flex-1 grid-cols-2 gap-2 sm:grid-cols-4">
						{#each group.links as link (link.href)}
							<li>
								{#if link.comingSoon}
									<ComingSoon when block>
										<span class="{card} block">
											<span class="block truncate font-semibold text-black dark:text-white"
												>{link.label}</span
											>
										</span>
									</ComingSoon>
								{:else}
									<a href={link.href} class={card}>
										<span class="block truncate font-semibold text-black dark:text-white"
											>{link.label}</span
										>
									</a>
								{/if}
							</li>
						{/each}
					</ul>
				{:else}
					<ul class="flex flex-wrap gap-1.5">
						{#each group.links as link (link.href)}
							<li>
								{#if isCurrent(link.href)}
									<span aria-current="page" class="{pillCurrent} inline-block"
										>{@render linkLabel(link.label, link.icon)}</span
									>
								{:else}
									<a
										href={link.href}
										class="{pill} {link.tone ?? 'text-black dark:text-white'} inline-block"
										>{@render linkLabel(link.label, link.icon)}</a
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
<Modal
	isOpen={contents !== null}
	onClose={() => (contents = null)}
	maxWidth="md"
	title={m.framework_page_contents_title()}
>
	<button
		type="button"
		onclick={() => goTo(null)}
		class="{pill} text-primary-700 dark:text-primary-200 mb-3 flex cursor-pointer items-center gap-1.5"
	>
		<FaIcon icon={FaIconType.ArrowUp} />
		{m.framework_page_back_to_top()}
	</button>
	<ol class="columns-1 gap-x-4 text-sm sm:columns-2">
		{#each contents ?? [] as widget (widget.id)}
			<li class="break-inside-avoid">
				<a
					href="#{widget.id}"
					onclick={(e) => {
						e.preventDefault();
						goTo(widget.id);
					}}
					class="text-primary-700 dark:text-primary-200 hover:bg-primary-200/60 dark:hover:bg-primary-800/60 block truncate rounded px-1.5 py-1 leading-tight"
					>{widget.title}</a
				>
			</li>
		{/each}
	</ol>
</Modal>
{#if chooser}
	<Modal
		isOpen={choosing !== null}
		onClose={() => (choosing = null)}
		maxWidth="xl"
		title={choosing ?? ''}
	>
		{@render chooser(() => (choosing = null))}
	</Modal>
{/if}
{#if profiles.length}
	<ProfileChooser {profiles} {base} {switching} />
{/if}

{#snippet linkLabel(label: string, icon?: LabelIcon, code?: string)}
	{@const strip = code ? cardByCode(code) : undefined}
	{#if strip}
		<span class="inline-flex items-center gap-1.5 align-top"
			><span class="flex shrink-0"><CardStrip card={strip} /></span>{label}</span
		>
	{:else if icon}
		<span class="inline-flex items-center gap-1 align-top leading-tight">
			<span class="flex leading-none"><ArkhamIcon icon={icon.icon} /></span>
			<span class="sr-only">{label}</span>
			<span aria-hidden="true">{icon.text}</span>
		</span>
	{:else}
		{label}
	{/if}
{/snippet}

<!-- A group's members follow its name as avatars where the line has room for them. -->
{#snippet identity()}
	<span class="flex items-center gap-x-3">
		<SubjectName {subject} caption />
		{#if subject.members.length && !(host && crumbs.length > 1)}
			<span class="hidden flex-wrap items-center gap-1 sm:flex">
				{#each subject.members as member, i (i)}
					{@const card = member.iconCardCode ? (cardByCode(member.iconCardCode) ?? null) : null}
					{#if card}
						<span title={member.name} class="flex"><CardCircle {card} size="xs" /></span>
					{:else}
						<span class="text-xs font-normal">{member.name}</span>
					{/if}
				{/each}
			</span>
		{/if}
	</span>
{/snippet}
