import { Campaign as CampaignEnum, CardClass, CardType, type Product } from '@5argon/arkham-kohaku';
import { parse as parseYaml } from 'yaml';

/**
 * Someone is credited as a contributor by slug, or as a guest who appears just this once.
 */
export interface CreditJson {
	by?: string;
	guest?: {
		name: string;
		url?: string;
		avatarCardCode?: string;
		avatarUrl?: string;
	};
}

export interface WrittenReview extends CreditJson {
	/**
	 * Who wrote it and the point in time it speaks about, like `5argon-evergreen`, unique among what's
	 * said about the card. The page links to it as `#id`, and the card is already in the link.
	 */
	id: string;
	/**
	 * The name of its file without `.md`. It can be anything, and only says which file a problem is in.
	 */
	fileName: string;
	/**
	 * When it came out, which is what orders the latest.
	 */
	date: string;
	/**
	 * When it was last changed, shown beside `date` on the review itself.
	 */
	updated?: string;
	/**
	 * The point in time it speaks about: an id of the Current environment.
	 */
	environment: string;
	/**
	 * Where it was first published, if it wasn't here.
	 */
	originalUrl?: string;
	/**
	 * Written before every card of the products that began its point was revealed.
	 */
	preview?: boolean;
	/**
	 * The markdown after the front matter, in the same format as a deck guide.
	 */
	body: string;
}

export type MediaJson =
	| { youtube: string }
	| { twitch: string }
	/**
	 * Lives on another site. `as` tells what's there when it isn't something to read.
	 */
	| { url: string; as?: 'video' | 'audio' }
	/**
	 * Can't be linked to, so it's only credited.
	 */
	| { discord: true };

export interface KnownCardJson {
	code: string;
	/**
	 * For a video, where it starts talking about the card, like `12:34`.
	 */
	start?: string;
	/**
	 * For an article, the text to jump to.
	 */
	text?: string;
}

/**
 * A card just revealed in a preview, before it's in the card data. All there is to go on is what's
 * stated here, and once the card data has it a test asks to use its code instead.
 */
export interface TemporaryCardJson {
	name: string;
	type: CardType;
	class: CardClass | CardClass[];
	level?: number;
}

type SourceCardJson = KnownCardJson | TemporaryCardJson;

export interface SourceJson extends CreditJson {
	title: string;
	date: string;
	/**
	 * Defaults to the point of the Current environment on `date`, which is Evergreen for anything older
	 * than that since those products released almost altogether.
	 */
	environment?: string;
	/**
	 * Language code, when it isn't in English.
	 */
	language?: string;
	official?: boolean;
	/**
	 * An official preview that goes card by card, so it's on those cards' pages like any creator's.
	 */
	cardByCard?: boolean;
	media: MediaJson;
	cards: SourceCardJson[];
	/**
	 * Campaigns it speaks about, listed on their pages. `cards` can be empty with this.
	 */
	campaigns?: CampaignEnum[];
}

interface PreviewSeasonJson {
	title: string;
	order: number;
	groups: {
		title: string;
		/**
		 * Which products' preview seasons it's part of.
		 */
		products: Product[];
		sources: SourceJson[];
	}[];
}

const writtenFiles = import.meta.glob<string>('../../starter-content/review/card/*/*.md', {
	eager: true,
	query: '?raw',
	import: 'default'
});

const sourceFiles = import.meta.glob<SourceJson[]>('../../starter-content/review/source/*.json', {
	eager: true,
	import: 'default'
});

const seasonFiles = import.meta.glob<PreviewSeasonJson>(
	'../../starter-content/review/preview/*.json',
	{
		eager: true,
		import: 'default'
	}
);

/**
 * Reads a review's file, which starts with its details as YAML front matter. Its id comes from who
 * wrote it and the point in time it speaks about, so the file can be named anything.
 */
export function parseWrittenReview(fileName: string, file: string): WrittenReview {
	const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(file);
	const details: Partial<WrittenReview> = match === null ? {} : parseYaml(match[1]);
	const author =
		details.by ??
		details.guest?.name
			?.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-|-$/g, '');
	const id =
		author !== undefined && details.environment !== undefined
			? `${author}-${details.environment}`
			: fileName;
	return {
		...details,
		id,
		fileName,
		body: match === null ? file : file.slice(match[0].length)
	} as WrittenReview;
}

const writtenReviews = new Map<string, WrittenReview[]>();

/**
 * The card each written review is about.
 */
export const reviewedCode = new Map<WrittenReview, string>();

for (const [path, file] of Object.entries(writtenFiles)) {
	const [code, name] = path.split('/').slice(-2);
	const reviews = writtenReviews.get(code) ?? [];
	const review = parseWrittenReview(name.replace(/\.md$/, ''), file);
	reviews.push(review);
	reviewedCode.set(review, code);
	writtenReviews.set(code, reviews);
}

export function writtenByCard(): [code: string, reviews: WrittenReview[]][] {
	return [...writtenReviews];
}

const seasons = Object.values(seasonFiles).sort((a, b) => a.order - b.order);

export const sources = Object.values(sourceFiles)
	.flat()
	.sort((a, b) => b.date.localeCompare(a.date));

export const previews = seasons.flatMap((season) =>
	season.groups.flatMap((group) => group.sources)
);

export function knownCards(source: SourceJson): KnownCardJson[] {
	return source.cards.filter((on): on is KnownCardJson => 'code' in on);
}

export const previewGroups = seasons.flatMap((season) => season.groups);
