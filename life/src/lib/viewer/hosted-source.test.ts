import { describe, expect, it } from 'vitest';
import {
	hostedDownloadUrl,
	hostedShareHref,
	hostedSourceFromQuery,
	parseHostedLink
} from './hosted-source';

const DRIVE = '1AbCdEfGhIjKlMnOpQrStUvWxYz012345';
const DROPBOX = 'rvolkovnt20iwc5raih2t.qawjh904lo4v4g5w73fveog0h';

describe('parseHostedLink', () => {
	it('reads Google Drive share links', () => {
		const gd = { service: 'gd', id: DRIVE };
		expect(parseHostedLink(`https://drive.google.com/file/d/${DRIVE}/view?usp=sharing`)).toEqual(
			gd
		);
		expect(parseHostedLink(`https://drive.google.com/open?id=${DRIVE}`)).toEqual(gd);
		expect(parseHostedLink(`https://drive.google.com/uc?export=download&id=${DRIVE}`)).toEqual(gd);
		expect(
			parseHostedLink(`https://drive.usercontent.google.com/download?id=${DRIVE}&export=download`)
		).toEqual(gd);
	});

	it('reads Dropbox share links', () => {
		const dr = { service: 'dr', id: DROPBOX };
		expect(
			parseHostedLink(
				'https://www.dropbox.com/scl/fi/rvolkovnt20iwc5raih2t/arkham-life-Pawley-823-HE4-C4C-compiled-profile-2026-12-06.ahlifepro?rlkey=qawjh904lo4v4g5w73fveog0h&dl=0'
			)
		).toEqual(dr);
		expect(
			parseHostedLink(
				'https://dl.dropboxusercontent.com/scl/fi/rvolkovnt20iwc5raih2t/x?rlkey=qawjh904lo4v4g5w73fveog0h&st=abc'
			)
		).toEqual(dr);
	});

	it('reads arkham.life links to a hosted profile', () => {
		expect(parseHostedLink(`https://arkham.life/p?gd=${DRIVE}`)).toEqual({
			service: 'gd',
			id: DRIVE
		});
		expect(parseHostedLink(`https://arkham.life/p/dr/${DROPBOX}~ABC-DEF-GHI/cards`)).toEqual({
			service: 'dr',
			id: DROPBOX
		});
	});

	it('refuses anything else', () => {
		expect(parseHostedLink('not a link')).toBeNull();
		expect(parseHostedLink('https://www.dropbox.com/scl/fi/abc/x.ahlifepro')).toBeNull();
		expect(parseHostedLink('https://drive.google.com/drive/folders')).toBeNull();
		expect(parseHostedLink('https://example.com/file.ahlifepro')).toBeNull();
	});
});

describe('hostedSourceFromQuery', () => {
	it('takes a well-formed id only', () => {
		expect(hostedSourceFromQuery(new URLSearchParams(`gd=${DRIVE}`))).toEqual({
			service: 'gd',
			id: DRIVE
		});
		expect(hostedSourceFromQuery(new URLSearchParams('dr=no-dot'))).toBeNull();
		expect(hostedSourceFromQuery(new URLSearchParams(''))).toBeNull();
	});
});

describe('links out', () => {
	it('shares and downloads', () => {
		const dr = { service: 'dr' as const, id: DROPBOX };
		expect(hostedShareHref(dr)).toBe(`/p?dr=${DROPBOX}`);
		expect(hostedDownloadUrl(dr, undefined)).toBe(
			'https://dl.dropboxusercontent.com/scl/fi/rvolkovnt20iwc5raih2t/profile.ahlifepro?rlkey=qawjh904lo4v4g5w73fveog0h'
		);
		expect(hostedDownloadUrl({ service: 'gd', id: DRIVE }, undefined)).toBeNull();
		expect(hostedDownloadUrl({ service: 'gd', id: DRIVE }, 'KEY')).toBe(
			`https://www.googleapis.com/drive/v3/files/${DRIVE}?alt=media&key=KEY`
		);
	});
});
