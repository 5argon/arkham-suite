<!-- @component Every customizable card: its use count, the options decks ticked (with the latest investigator) and the levels reached; each count and level opens its decks. -->
<script lang="ts">
	import { CardLine, CardStrip } from '@5argon/arkham-life-ui';
	import { customizableRows } from '$lib/campaign/utils/card-filters';
	import { countedDecks, type DeckSource } from '$lib/campaign/decks/deck-views';
	import { cardLabel } from '$lib/campaign/decks/card-views';
	import type { Card } from '@5argon/arkham-kohaku';
	import type { CustomizableUsage, DeckCustomization } from '$lib/profile/profile-types';
	import {
		COUNT_ACCENT,
		DecksButton,
		DecksModal,
		DecksModalState,
		HoverTip,
		HoverTipState,
		TimesCount,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		customizableUsage,
		source,
		classFilter = null
	}: {
		customizableUsage: CustomizableUsage;
		/** Where the counts find their decks. */
		source: DeckSource;
		classFilter?: string | null;
	} = $props();

	const rows = $derived(customizableRows(customizableUsage, classFilter));

	const litChip =
		'bg-secondary-100 dark:bg-secondary-900 text-secondary-700 dark:text-secondary-200 font-semibold';
	const dimChip = 'bg-primary-100/50 dark:bg-primary-800/40 text-primary-400';
	const levelDetail = (decks: number) =>
		decks > 0
			? m.cards_keywords_level_decks({ count: decks })
			: m.cards_keywords_level_not_reached();

	const tip = new HoverTipState();
	const modal = new DecksModalState();

	/** The decks of a count of a card: all of them, or those whose customization meets `pred`. */
	const content = (
		card: Card,
		what: string | null,
		count: number,
		pred: (c: DeckCustomization) => boolean
	) => ({
		title: what ? `${cardLabel(card)} · ${what}` : cardLabel(card),
		summary: m.cards_usage_used_in({ count }),
		decks: {
			...countedDecks(source, count, (d) => {
				const c = d.customized?.[card.code];
				return !!c && pred(c);
			}),
			figure: (d: (typeof source.decks)[number]) =>
				m.cards_insights_level({ lv: d.customized?.[card.code]?.level ?? 0 })
		}
	});
</script>

{#if rows.length}
	<div class="@container">
		<div class="grid grid-cols-1 gap-x-6 gap-y-3 text-sm @2xl:grid-cols-2 @5xl:grid-cols-3">
			{#each rows as r (r.card.code)}
				<div class="border-primary-100 dark:border-primary-800 flex flex-col gap-1 border-t pt-2">
					<div class="flex items-center justify-between gap-2">
						<CardLine card={r.card} greyedOut={r.total === 0} hideQuantity />
						<span class="inline-block w-10 shrink-0 text-right tabular-nums">
							{#if r.total}
								<DecksButton
									class={COUNT_ACCENT}
									label="{cardLabel(r.card)}: ×{r.total}"
									{modal}
									content={() => content(r.card, null, r.total, () => true)}
								>
									<TimesCount value={r.total} />
								</DecksButton>
							{:else}
								<TimesCount value={r.total} />
							{/if}
						</span>
					</div>
					{#each r.options as o, i (i)}
						<div class="flex items-center gap-2">
							<span class="text-primary-300 flex w-9 shrink-0 items-center tracking-tighter">
								{'□'.repeat(o.boxes)}
							</span>
							<span
								role="note"
								aria-label="{o.title}{o.description ? ` — ${o.description}` : ''}"
								class="min-w-0 flex-1 cursor-default truncate {o.count > 0
									? 'font-semibold text-black dark:text-white'
									: 'text-primary-400'}"
								onmouseenter={(e) => tip.showText(o.description, e)}
								onmouseleave={tip.hide}
							>
								{o.title}
							</span>
							{#if o.count > 0}
								<div class="flex shrink-0 items-center gap-1">
									{#if o.recent}<CardStrip card={o.recent} />{/if}
									<span class="inline-block w-6 text-right text-xs tabular-nums">
										<DecksButton
											class={COUNT_ACCENT}
											label="{cardLabel(r.card)} · {o.title}: ×{o.count}"
											{modal}
											content={() =>
												content(r.card, o.title, o.count, (c) => c.options.includes(o.index))}
										>
											<TimesCount value={o.count} />
										</DecksButton>
									</span>
								</div>
							{/if}
						</div>
					{/each}
					<div class="flex flex-wrap items-center gap-1 pt-0.5">
						<span class="text-primary-400 mr-1 text-[0.65rem] tracking-wide uppercase">
							{m.cards_keywords_levels()}
						</span>
						{#each Array.from({ length: r.maxLevel + 1 }, (_, l) => l) as lvl (lvl)}
							{@const decks = r.levels[lvl] ?? 0}
							{@const label = `${m.cards_keywords_level({ level: lvl })} — ${levelDetail(decks)}`}
							{#if decks > 0}
								<button
									type="button"
									aria-haspopup="dialog"
									aria-label={label}
									class="cursor-pointer rounded px-1.5 py-0.5 text-xs tabular-nums hover:opacity-70 {litChip}"
									onclick={() =>
										modal.open(
											content(
												r.card,
												m.cards_insights_level({ lv: lvl }),
												decks,
												(c) => c.level === lvl
											)
										)}
									onmouseenter={(e) => tip.showText(levelDetail(decks), e)}
									onmouseleave={tip.hide}
								>
									{m.cards_keywords_level({ level: lvl })}
								</button>
							{:else}
								<span
									role="img"
									aria-label={label}
									class="cursor-default rounded px-1.5 py-0.5 text-xs tabular-nums {dimChip}"
									onmouseenter={(e) => tip.showText(levelDetail(decks), e)}
									onmouseleave={tip.hide}
								>
									{m.cards_keywords_level({ level: lvl })}
								</span>
							{/if}
						{/each}
					</div>
				</div>
			{/each}
		</div>
	</div>

	<HoverTip {tip} markup />
	<DecksModal {modal} />
{:else}
	<WidgetEmpty>{m.cards_none_owned()}</WidgetEmpty>
{/if}
