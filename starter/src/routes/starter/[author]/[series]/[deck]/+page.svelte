<script lang="ts">
	import { resolve } from '$app/paths';
	import {
		Button,
		CardCircle,
		DeckDisplay,
		FaIconType,
		MarginFull,
		MarginText,
		PageLead,
		SmallTabs
	} from '@5argon/arkham-life-ui';
	import { deck as deckUtils, linkedAhdbDeckToDeck } from '@5argon/arkham-kohaku';
	import { tick } from 'svelte';
	import { quintOut } from 'svelte/easing';
	import { fly } from 'svelte/transition';

	import { createCardResolver, getAllCards, loadAllTabooLists } from '$lib/card-data';
	import OpenGraph from '$lib/components/OpenGraph.svelte';
	import DownloadDeckJsonModal from '$lib/design/components/deck/DownloadDeckJsonModal.svelte';
	import UpgradePlanView from '$lib/design/pages/tool/upgrade/layout/UpgradePlanView.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import {
		starterByline,
		starterDeck,
		starterDeckHref,
		toCore2026Code
	} from '$lib/starter-content';
	import { deckEnvironmentDisplay } from '$lib/starter-content/environment';
	import {
		deckForExport,
		starterDeckDescription,
		starterDeckJsonLd
	} from '$lib/starter-content/seo';
	import { protoStringRestore } from '$lib/tool/script/export/proto-string-restore';
	import { STARTER_TEAM_ANCHOR, starterTeam } from '$lib/tool/starter/team-cart.svelte';

	const { data } = $props();
	const resolver = createCardResolver();
	const resolveText = (code: string) => data.mentionedText[code];
	const tabooLists = loadAllTabooLists();
	const entry = $derived(data.entry);
	const author = $derived(entry.series.author);

	// One tab per XP breakpoint, labeled with the XP the build actually uses,
	// plus the upgrade plan when the author provided one.
	const versions = $derived(
		entry.versions.map((version, index) => {
			const deck = linkedAhdbDeckToDeck({ deck: version.deck }, resolver, tabooLists);
			return { index, breakpoint: version.breakpoint, deck, xp: deckUtils.calculateDeckXp(deck) };
		})
	);
	// Stored as the planner's ?i= value, i.e. URL-encoded base64; card codes
	// get the same Core Set 2026 normalization as the decks.
	const plan = $derived.by(() => {
		if (entry.upgradePlan === undefined) return null;
		const restored = protoStringRestore(decodeURIComponent(entry.upgradePlan));
		return {
			...restored,
			rows: restored.rows.map((r) => ({
				...r,
				left: r.left === null ? null : toCore2026Code(r.left),
				right: r.right === null ? null : toCore2026Code(r.right)
			}))
		};
	});
	const tabs = $derived([
		...versions.map((v) => ({
			value: String(v.index),
			label: m.starter_decks_xp_tab({ xp: v.xp })
		})),
		...(plan === null ? [] : [{ value: 'plan', label: m.starter_decks_upgrade_plan() }])
	]);
	let tab = $state('0');
	const shownVersion = $derived(versions.find((v) => String(v.index) === tab) ?? versions[0]);

	const member = $derived({
		author: author.slug,
		series: entry.series.slug,
		slug: entry.slug
	});
	const inTeam = $derived(starterTeam.has(member));
	const investigatorTaken = $derived(
		!inTeam &&
			starterTeam.hasInvestigator(
				entry.primary.investigator_code,
				(m) => starterDeck(m.author, m.series, m.slug)?.primary.investigator_code
			)
	);

	// Jumps to the team strip so the newly added deck is in view.
	async function addToTeam() {
		starterTeam.add(member);
		await tick();
		document.getElementById(STARTER_TEAM_ANCHOR)?.scrollIntoView({ block: 'start' });
	}

	let showDownload = $state(false);
	// While the full description reader is open, the header DeckDisplay takes
	// over the page; the extra content below must step aside too.
	let readingDescription = $state(false);
	const downloadItems = $derived(
		versions.map((v) => ({
			label: m.starter_decks_xp_tab({ xp: v.xp }),
			deck: deckForExport(entry.versions[v.index].deck),
			fileName: `${entry.slug}-${v.xp}xp.json`
		}))
	);
</script>

<OpenGraph
	description={starterDeckDescription(entry)}
	image={entry.bannerUrl ?? 'image/resource/starter.webp'}
	title={m.starter_decks_deck_title({ deck: entry.primary.name })}
	url={starterDeckHref(entry)}
	canonical
	author={author.name}
	jsonLd={starterDeckJsonLd(entry)}
/>

<PageLead title={entry.primary.name} />

<MarginText>
	<div class="mb-3 flex flex-col items-center gap-2">
		<p class="text-primary-800 dark:text-primary-200 text-center text-sm">
			<a
				class="inline-flex items-center gap-1.5 align-middle font-semibold hover:underline"
				href={resolve('/member/[author]', { author: author.slug })}
			>
				{#if author.avatarCard}
					<CardCircle card={author.avatarCard} />
				{/if}
				{m.starter_decks_by_author({ author: author.name })}
			</a>
			·
			<a
				class="inline-flex items-center gap-1.5 align-middle font-semibold hover:underline"
				href={resolve('/starter/[author]/[series]', {
					author: entry.series.author.slug,
					series: entry.series.slug
				})}
			>
				{#if entry.series.iconCard}
					<CardCircle card={entry.series.iconCard} shape="rounded" />
				{/if}
				{entry.series.name}
			</a>
		</p>
		<div class="flex flex-wrap justify-center gap-2">
			<Button
				highlighted={!inTeam && !starterTeam.isFull && !investigatorTaken}
				disabled={!inTeam && (starterTeam.isFull || investigatorTaken)}
				icon={inTeam ? FaIconType.Delete : FaIconType.Add}
				label={inTeam
					? m.starter_decks_remove_from_team()
					: starterTeam.isFull
						? m.starter_decks_team_full()
						: investigatorTaken
							? m.starter_decks_investigator_taken()
							: m.starter_decks_add_to_team()}
				onClick={() => (inTeam ? starterTeam.remove(member) : addToTeam())}
			/>
			<Button
				icon={FaIconType.Export}
				label={m.starter_decks_download_json()}
				onClick={() => (showDownload = true)}
			/>
		</div>
	</div>
	<p class="text-primary-700 dark:text-primary-300 mb-4 text-center text-sm">
		{#if entry.series.sourceUrl}
			{m.starter_decks_source_note_before({ author: author.name })}
			<a class="underline" href={entry.series.sourceUrl} rel="noopener" target="_blank"
				>{m.starter_decks_source_note_link()}</a
			>,
			{m.starter_decks_source_note_after()}
		{:else if author.siteOwner}
			{m.starter_decks_arkhamdb_note_own()}
		{:else}
			{m.starter_decks_arkhamdb_note({ author: author.name })}
		{/if}
	</p>
</MarginText>

{#snippet versionTabs()}
	{#if tabs.length > 1}
		<div class="flex justify-center">
			<SmallTabs options={tabs} value={tab} onSelect={(v) => (tab = v)} />
		</div>
	{/if}
{/snippet}

<MarginFull>
	<!-- The banner and description always show the base build; the tabs only
	     swap the lists beneath them. -->
	<DeckDisplay
		cardResolver={resolver}
		{resolveText}
		deck={versions[0].deck}
		environment={deckEnvironmentDisplay(entry.environment)}
		mode="decklist"
		byline={starterByline(entry.series)}
		beforeList={versionTabs}
		hideList={shownVersion.index !== 0 || tab === 'plan'}
		highlightStatsAtLeast={4}
		dimStatsAtMost={2}
		bind:showDescriptionReader={readingDescription}
	/>
	{#if readingDescription}
		<!-- reader open -->
	{:else if tab === 'plan' && plan !== null}
		<!-- Matches the header display's own gap between its tabs and lists. -->
		<!-- Same entrance as the card lists, so switching tabs feels uniform. -->
		<div class="mt-2" in:fly|global={{ duration: 250, delay: 200, easing: quintOut }}>
			<UpgradePlanView {plan} cards={getAllCards()} {tabooLists} />
		</div>
	{:else if shownVersion.index !== 0}
		{#key shownVersion.index}
			<div class="mt-2">
				<DeckDisplay cardResolver={resolver} deck={shownVersion.deck} mode="decklist" hideHeader />
			</div>
		{/key}
	{/if}
</MarginFull>

<DownloadDeckJsonModal
	title={m.starter_decks_download_json()}
	items={downloadItems}
	isOpen={showDownload}
	onClose={() => (showDownload = false)}
/>
