import { Campaign as CampaignEnum, CardClass, CardType, environment } from '@5argon/arkham-kohaku';
import { timingDirectiveProblems } from '@5argon/arkham-life-ui/markdown';

import { contributor, toCore2026Code } from '$lib/starter-content';
import { environmentTalkingPool } from '$lib/tool/environment-choices';
import { isRewardCard } from '$lib/utility/reward';

import { hasCardText } from '../card-text';
import { buildQlProblems } from '../card-users';
import { ruleDirectiveProblems } from '../rules';
import { entriesByCard } from './by-card';
import {
	cardByCode,
	reviewableCards,
	reviewableCodes,
	reviewCardCodes,
	reviewProducts
} from './cards';
import { knownPoints } from './entry';
import {
	type CreditJson,
	previewGroups,
	previews,
	type SourceJson,
	sources,
	type TemporaryCardJson,
	writtenByCard,
	type WrittenReview
} from './files';
import { isOnlyAboutCampaigns, sourceEnvironmentId } from './source-entry';
import { writtenEntry } from './written-entry';

function creditProblems(credit: CreditJson, where: string): string[] {
	if ((credit.by === undefined) === (credit.guest === undefined)) {
		return [`${where}: credit either a contributor or a guest`];
	}
	if (credit.by !== undefined && contributor(credit.by) === undefined) {
		return [`${where}: unknown contributor ${credit.by}`];
	}
	if (credit.guest?.avatarCardCode && !cardByCode.has(credit.guest.avatarCardCode)) {
		return [`${where}: unknown avatar card ${credit.guest.avatarCardCode}`];
	}
	return [];
}

function subsectionProblems(review: WrittenReview, code: string, where: string): string[] {
	const problems: string[] = [];
	const seen = new Set<string>();
	const pool = environmentTalkingPool(review.environment);
	for (const { code: about } of writtenEntry(review).subsections ?? []) {
		// The card under review, or one with no page to be collected on, is only a heading.
		const card = cardByCode.get(about);
		if (about === code || card === undefined || !reviewableCodes.has(about)) continue;
		if (seen.has(about)) problems.push(`${where}: two headings link to ${card.name}`);
		seen.add(about);
		if (pool !== undefined && !pool.includes(card.product) && !isRewardCard(card)) {
			problems.push(`${where}: ${card.name} isn't out yet at environment ${review.environment}`);
		}
	}
	return problems;
}

/**
 * What's wrong with talking about this card at this point in time.
 */
function subjectProblems(code: string, environmentId: string | undefined, where: string): string[] {
	const problems: string[] = [];
	const card = cardByCode.get(code);
	if (card === undefined || !reviewableCodes.has(code)) {
		return [`${where}: ${code} isn't a card that can be reviewed`];
	}
	if (toCore2026Code(code) !== code) {
		problems.push(`${where}: ${code} is a reprint, use ${toCore2026Code(code)}`);
	}
	const pool = environmentId === undefined ? undefined : environmentTalkingPool(environmentId);
	if (environmentId !== undefined && pool === undefined) {
		problems.push(`${where}: unknown environment ${environmentId}`);
	}
	// "Reward cards may be used regardless of release date." (Grimoire 12.001)
	if (pool !== undefined && !pool.includes(card.product) && !isRewardCard(card)) {
		problems.push(`${where}: ${card.name} isn't out yet at environment ${environmentId}`);
	}
	return problems;
}

function temporaryCardProblems(on: TemporaryCardJson, preview: boolean, where: string): string[] {
	const problems: string[] = [];
	if (!preview) problems.push(`${where}: only a preview can list a card not in the card data`);
	if (on.name.trim().length === 0) problems.push(`${where}: a card needs a name`);
	if (!Object.values(CardType).includes(on.type)) {
		problems.push(`${where}: ${on.name} has unknown type ${on.type}`);
	}
	const classes = Array.isArray(on.class) ? on.class : [on.class];
	const validClasses = classes.every((c) => Object.values(CardClass).includes(c));
	if (classes.length < 1 || classes.length > 3 || !validClasses) {
		problems.push(`${where}: ${on.name} has unknown class ${classes.join(', ')}`);
	}
	if (on.level !== undefined && (!Number.isInteger(on.level) || on.level < 0 || on.level > 5)) {
		problems.push(`${where}: ${on.name} has level ${on.level}, which should be 0 to 5`);
	}
	const known = reviewableCards.find(
		(card) =>
			card.name.toLowerCase() === on.name.trim().toLowerCase() && (card.xp ?? 0) === (on.level ?? 0)
	);
	if (known !== undefined) {
		problems.push(
			`${where}: ${on.name} is in the card data now, use its code ${toCore2026Code(known.code)}`
		);
	}
	return problems;
}

function dateProblems(date: string | undefined, where: string, sinceChapterTwo = true): string[] {
	if (date === undefined || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
		return [`${where}: date must look like 2026-01-31`];
	}
	return sinceChapterTwo && date < environment.chapterTwoAnnouncedDate
		? [`${where}: older than the Chapter 2 announcement`]
		: [];
}

/**
 * What's wrong with a source, written to be fixed by whoever just added it.
 */
export function sourceProblems(source: SourceJson, preview: boolean): string[] {
	const where = `"${source.title}"`;
	const problems = creditProblems(source, where);
	// Only Chapter 2 cards have to be newer than its announcement, a campaign's guide can be any age.
	const badDate = dateProblems(source.date, where, !isOnlyAboutCampaigns(source));
	if (badDate.length > 0) return [...problems, ...badDate];
	const environmentId = sourceEnvironmentId(source);
	if (!preview && source.cards.length === 0 && (source.campaigns?.length ?? 0) === 0) {
		problems.push(`${where}: say which cards or campaigns it speaks about`);
	}
	for (const campaign of source.campaigns ?? []) {
		if (!Object.values(CampaignEnum).includes(campaign)) {
			problems.push(`${where}: unknown campaign ${campaign}`);
		}
	}
	const seen = new Set<string>();
	for (const on of source.cards) {
		if (!('code' in on)) {
			problems.push(...temporaryCardProblems(on, preview, where));
			continue;
		}
		if (seen.has(on.code)) problems.push(`${where}: lists ${on.code} twice`);
		seen.add(on.code);
		problems.push(
			...subjectProblems(
				on.code,
				preview && source.environment === undefined ? undefined : environmentId,
				where
			)
		);
		if (on.start !== undefined) {
			if (!/^(\d+:)?\d{1,2}:\d{2}$/.test(on.start)) {
				problems.push(`${where}: start must look like 12:34, not ${on.start}`);
			}
			if (!('youtube' in source.media || 'twitch' in source.media)) {
				problems.push(`${where}: only a video can start partway through`);
			}
		}
		if (on.text !== undefined && !('url' in source.media)) {
			problems.push(`${where}: only an article has text to jump to`);
		}
	}
	return problems;
}

/**
 * A preview speaks about a point with new products, before its products come out and every card of
 * them is known.
 */
export function previewProblems(review: WrittenReview, where = review.fileName): string[] {
	if (review.preview === undefined) return [];
	if (review.preview !== true) return [`${where}: preview is only ever true, or left out`];
	const point = knownPoints.find((p) => p.id === review.environment);
	// An unknown point is already a problem of its own.
	if (point === undefined) return [];
	if (point.id === environment.currentEnvironmentEvergreenId) {
		return [`${where}: a preview needs a point after Evergreen, which has new products`];
	}
	if (typeof review.date === 'string' && review.date >= point.date) {
		return [`${where}: a preview comes before its point begins on ${point.date}`];
	}
	return [];
}

/**
 * Everything wrong with the content, for a test to fail on.
 */
export function reviewProblems(): string[] {
	const problems: string[] = [];
	for (const [code, reviews] of writtenByCard()) {
		const ids = new Set<string>();
		for (const review of reviews) {
			const where = `${code}/${review.fileName}.md`;
			if (ids.has(review.id)) {
				problems.push(
					`${where}: another review of this card is by the same person at the same point`
				);
			}
			ids.add(review.id);
			problems.push(...creditProblems(review, where));
			problems.push(...dateProblems(review.date, where));
			if (review.updated !== undefined) {
				const updatedProblems = dateProblems(review.updated, `${where} updated`);
				problems.push(...updatedProblems);
				if (updatedProblems.length === 0 && review.updated <= review.date) {
					problems.push(`${where}: updated must be after date`);
				}
			}
			if (review.originalUrl !== undefined && !/^https:\/\/\S+$/.test(review.originalUrl)) {
				problems.push(`${where}: originalUrl must be a full https address`);
			}
			if (typeof review.environment !== 'string' || review.environment.length === 0) {
				problems.push(`${where}: needs an environment`);
			}
			problems.push(...previewProblems(review, where));
			problems.push(...subjectProblems(code, review.environment, where));
			problems.push(...subsectionProblems(review, code, where));
			for (const match of review.body.matchAll(/\]\(\/card\/(\w+)\)/g)) {
				if (!cardByCode.has(match[1])) problems.push(`${where}: links to unknown card ${match[1]}`);
			}
			for (const problem of [
				...ruleDirectiveProblems(review.body),
				...timingDirectiveProblems(review.body)
			]) {
				problems.push(`${where}: ${problem}`);
			}
		}
	}
	problems.push(...buildQlProblems(new Set(reviewCardCodes())));
	for (const source of sources) problems.push(...sourceProblems(source, false));
	for (const source of previews) problems.push(...sourceProblems(source, true));
	for (const group of previewGroups) {
		for (const product of group.products) {
			if (!reviewProducts.includes(product)) {
				problems.push(`Preview group "${group.title}": unknown product ${product}`);
			}
		}
		if (group.products.length === 0) problems.push(`Preview group "${group.title}": no products`);
	}
	for (const [code, entries] of entriesByCard) {
		const ids = entries.map((entry) => entry.id);
		const repeated = ids.filter((id, i) => ids.indexOf(id) !== i);
		if (repeated.length > 0) problems.push(`${code}: repeats ${repeated.join(', ')}`);
	}
	return problems;
}

/**
 * Cards with a page that have no text to show, because the text file needs regenerating.
 */
export function cardsMissingText(): string[] {
	return reviewCardCodes().filter((code) => !hasCardText(code));
}
