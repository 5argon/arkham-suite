import { environment } from '@5argon/arkham-kohaku';
import type { ReviewMedium } from '@5argon/arkham-life-ui';

import { dateLabel } from '$lib/utility/date-label';

import { environmentDisplay, personOf, type ReviewEntry } from './entry';
import type { KnownCardJson, MediaJson, SourceJson } from './files';

const languageNames = new Intl.DisplayNames(['en'], { type: 'language' });

function startSeconds(start: string): number {
	return start.split(':').reduce((total, part) => total * 60 + Number(part), 0);
}

export function sourceEnvironmentId(source: SourceJson): string {
	return (
		source.environment ??
		environment.currentEnvironmentVersions(source.date).at(-1)?.id ??
		environment.currentEnvironmentEvergreenId
	);
}

export function mediumOf(media: MediaJson): ReviewMedium {
	if ('youtube' in media || 'twitch' in media) return 'video';
	if ('url' in media) return media.as ?? 'text';
	return 'text';
}

function twitchTime(seconds: number): string {
	const h = Math.floor(seconds / 3600);
	const m = Math.floor((seconds % 3600) / 60);
	return `${h}h${m}m${seconds % 60}s`;
}

/**
 * Where it is on its own site, opening right at the card when it's known where that is.
 */
export function sourceUrl(
	media: MediaJson,
	on?: Pick<KnownCardJson, 'start' | 'text'>
): string | undefined {
	const seconds = on?.start === undefined ? undefined : startSeconds(on.start);
	if ('youtube' in media) {
		const url = `https://www.youtube.com/watch?v=${media.youtube}`;
		return seconds === undefined ? url : `${url}&t=${seconds}s`;
	}
	if ('twitch' in media) {
		const url = `https://www.twitch.tv/videos/${media.twitch}`;
		return seconds === undefined ? url : `${url}?t=${twitchTime(seconds)}`;
	}
	if ('url' in media) {
		return on?.text === undefined ? media.url : textFragmentUrl(media.url, on.text);
	}
	return undefined;
}

/**
 * Jumps to that text once the page opens, or just opens the page where a browser can't.
 */
export function textFragmentUrl(url: string, text: string): string {
	return `${url}#:~:text=${encodeURIComponent(text).replaceAll('-', '%2D')}`;
}

export function sourceId(media: MediaJson, title: string): string {
	if ('youtube' in media) return `yt-${media.youtube}`;
	if ('twitch' in media) return `tw-${media.twitch}`;
	const url = 'url' in media ? media.url : title;
	const last =
		url
			.replace(/[?#].*$/, '')
			.replace(/\/+$/, '')
			.split('/')
			.pop() ?? url;
	return last.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

export function isOnlyAboutCampaigns(source: SourceJson): boolean {
	return (source.campaigns?.length ?? 0) > 0 && source.cards.length === 0;
}

export function sourceEntry(
	source: SourceJson,
	on: KnownCardJson | undefined,
	preview: boolean
): ReviewEntry {
	return {
		id: sourceId(source.media, source.title),
		medium: mediumOf(source.media),
		person: personOf(source),
		title: source.title,
		// A campaign plays the same whichever player cards are out.
		environment: isOnlyAboutCampaigns(source)
			? undefined
			: environmentDisplay(sourceEnvironmentId(source)),
		date: source.date,
		dateLabel: dateLabel(source.date),
		preview: preview || undefined,
		official: source.official,
		languageLabel: source.language && languageNames.of(source.language),
		startLabel: on?.start,
		externalHref: sourceUrl(source.media, on)
	};
}
