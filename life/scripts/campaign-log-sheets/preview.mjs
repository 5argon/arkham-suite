// Draws sheets/<sheet>.json over its rasterized sheet, to check slot positions by eye.
//
//   node life/scripts/campaign-log-sheets/preview.mjs --out <folder> [--sample] [--width 1200] [sheet ...]
//
// Without --sample each slot is outlined and labelled with its id; with --sample, slots are filled
// with stand-in handwriting so the sizes can be judged.

import { readFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const sharp = require('sharp');
const life = join(here, '..', '..');

const args = process.argv.slice(2);
const flag = (name) => {
	const i = args.indexOf(name);
	if (i < 0) return undefined;
	const v = args[i + 1];
	args.splice(i, 2);
	return v;
};
const out = flag('--out');
const width = Number(flag('--width') ?? 1200);
const sampleIdx = args.indexOf('--sample');
const sample = sampleIdx >= 0;
if (sample) args.splice(sampleIdx, 1);
if (!out) throw new Error('--out <folder> is required');
mkdirSync(out, { recursive: true });

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const HAND = "'Bradley Hand', 'Noteworthy', cursive";
const INK = '#1d3a8a';

const SAMPLE_TEXT = {
	player: 'Sirawat',
	investigator: 'Roland Banks',
	xp: '3',
	physical: '1',
	mental: '2'
};
const SAMPLE_LINES = [
	'The investigators burned the house.',
	'Lita was forced to find others.',
	'The ghoul priest is still alive.',
	'Your house is still standing.',
	'It is past midnight.'
];

function rot(slot, cx, cy) {
	return slot.angle ? ` transform="rotate(${slot.angle} ${cx} ${cy})"` : '';
}

function outline(slot) {
	const lab = (x, y) =>
		`<text x="${x}" y="${y}" font-size="4" font-family="Helvetica" fill="#c00" stroke="#fff" stroke-width="0.6" paint-order="stroke">${esc(slot.id)}</text>`;
	switch (slot.kind) {
		case 'text': {
			const size = slot.size ?? 9;
			const x0 = slot.align === 'center' ? slot.x - slot.w / 2 : slot.x;
			return `<g${rot(slot, slot.x, slot.y)}><rect x="${x0}" y="${slot.y - size * 0.8}" width="${slot.w}" height="${size}" fill="rgba(255,0,0,0.12)" stroke="#c00" stroke-width="0.4"/><line x1="${x0}" y1="${slot.y}" x2="${x0 + slot.w}" y2="${slot.y}" stroke="#c00" stroke-width="0.6"/>${lab(x0 + 1, slot.y - size * 0.8 + 4)}</g>`;
		}
		case 'area':
			return `<g${rot(slot, slot.x, slot.y)}><rect x="${slot.x}" y="${slot.y}" width="${slot.w}" height="${slot.h}" fill="rgba(0,90,255,0.10)" stroke="#05f" stroke-width="0.5"/>${lab(slot.x + 1, slot.y + 4)}</g>`;
		case 'check':
			return `<g${rot(slot, slot.x, slot.y)}><rect x="${slot.x - slot.s / 2}" y="${slot.y - slot.s / 2}" width="${slot.s}" height="${slot.s}" fill="rgba(0,160,0,0.25)" stroke="#080" stroke-width="0.5"/>${lab(slot.x + slot.s / 2 + 1, slot.y + 1.5)}</g>`;
		case 'boxes': {
			let s = '';
			for (let k = 0; k < slot.n; k++) {
				const x = slot.x + k * (slot.dx ?? 0);
				const y = slot.y + k * (slot.dy ?? 0);
				s += `<rect x="${x - slot.s / 2}" y="${y - slot.s / 2}" width="${slot.s}" height="${slot.s}" fill="rgba(160,0,160,0.25)" stroke="#808" stroke-width="0.4"/>`;
			}
			return `<g${rot(slot, slot.x, slot.y)}>${s}${lab(slot.x - slot.s / 2, slot.y - slot.s / 2 - 1)}</g>`;
		}
		case 'grid': {
			let s = '';
			for (let k = 0; k < slot.n; k++) {
				const c = k % slot.cols;
				const r = Math.floor(k / slot.cols);
				const x = slot.x + c * slot.dx;
				const y = slot.y + r * slot.dy;
				s += `<rect x="${x - slot.s / 2}" y="${y - slot.s / 2}" width="${slot.s}" height="${slot.s}" fill="rgba(160,0,160,0.25)" stroke="#808" stroke-width="0.4"/>`;
			}
			return `<g${rot(slot, slot.x, slot.y)}>${s}${lab(slot.x - slot.s / 2, slot.y - slot.s / 2 - 1)}</g>`;
		}
		case 'strike':
			return `<g${rot(slot, slot.x, slot.y)}><line x1="${slot.x}" y1="${slot.y}" x2="${slot.x + slot.w}" y2="${slot.y}" stroke="#e60" stroke-width="1.2" stroke-dasharray="2 1"/>${lab(slot.x, slot.y - 2)}</g>`;
		default:
			return '';
	}
}

function tick(x, y, s) {
	return `<path d="M ${x - s * 0.35} ${y} L ${x - s * 0.05} ${y + s * 0.32} L ${x + s * 0.45} ${y - s * 0.45}" fill="none" stroke="${INK}" stroke-width="${Math.max(0.8, s * 0.12)}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function filled(slot) {
	const field = slot.id.split('.').pop();
	switch (slot.kind) {
		case 'text': {
			const text = slot.sample ?? SAMPLE_TEXT[field] ?? slot.id.split('.').slice(-1)[0];
			const anchor = slot.align === 'center' ? ' text-anchor="middle"' : '';
			return `<text x="${slot.x}" y="${slot.y}" font-size="${slot.size ?? 9}" font-family="${HAND}" fill="${INK}"${anchor} textLength="${''}"${rot(slot, slot.x, slot.y)}>${esc(text)}</text>`.replace(
				' textLength=""',
				''
			);
		}
		case 'area': {
			const size = slot.size ?? 8;
			const pitch = slot.line ?? size * 1.35;
			const n = Math.max(1, Math.floor(slot.h / pitch));
			let s = '';
			for (let k = 0; k < n; k++) {
				const line = (slot.sampleLines ?? SAMPLE_LINES)[
					k % (slot.sampleLines ?? SAMPLE_LINES).length
				];
				s += `<text x="${slot.x + 1}" y="${slot.y + pitch * (k + 1) - pitch * 0.25}" font-size="${size}" font-family="${HAND}" fill="${INK}">${esc(line)}</text>`;
			}
			return `<g${rot(slot, slot.x, slot.y)}>${s}</g>`;
		}
		case 'check':
			return `<g${rot(slot, slot.x, slot.y)}>${tick(slot.x, slot.y, slot.s)}</g>`;
		case 'boxes': {
			let s = '';
			const fill = Math.ceil(slot.n / 2);
			for (let k = 0; k < fill; k++)
				s += tick(slot.x + k * (slot.dx ?? 0), slot.y + k * (slot.dy ?? 0), slot.s);
			return `<g${rot(slot, slot.x, slot.y)}>${s}</g>`;
		}
		case 'grid': {
			let s = '';
			for (let k = 0; k < Math.ceil(slot.n / 2); k++)
				s += tick(
					slot.x + (k % slot.cols) * slot.dx,
					slot.y + Math.floor(k / slot.cols) * slot.dy,
					slot.s
				);
			return `<g${rot(slot, slot.x, slot.y)}>${s}</g>`;
		}
		case 'strike':
			return `<g${rot(slot, slot.x, slot.y)}><path d="M ${slot.x} ${slot.y} L ${slot.x + slot.w} ${slot.y - 0.6}" stroke="${INK}" stroke-width="1" stroke-linecap="round"/></g>`;
		default:
			return '';
	}
}

const sheets = args.length
	? args
	: readdirSync(join(here, '..', '..', 'src', 'lib', 'campaign', 'log-sheet', 'sheets'))
			.filter((f) => f.endsWith('.json'))
			.map((f) => f.slice(0, -5));
for (const sheet of sheets) {
	const doc = JSON.parse(
		readFileSync(
			join(here, '..', '..', 'src', 'lib', 'campaign', 'log-sheet', 'sheets', `${sheet}.json`),
			'utf8'
		)
	);
	const anchors = JSON.parse(readFileSync(join(here, 'anchors', `${sheet}.json`), 'utf8'));
	const [W, H] = anchors.size;
	const pxW = width;
	const pxH = Math.round((H / W) * width);
	const body = (doc.slots ?? [])
		.filter((s) => typeof s.x === 'number')
		.map(sample ? filled : outline)
		.join('\n');
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${pxW}" height="${pxH}" viewBox="0 0 ${W} ${H}">${body}</svg>`;
	const img = sharp(join(life, 'static', 'image', 'campaign-log', `${sheet}.webp`)).resize(
		pxW,
		pxH
	);
	await img
		.composite([{ input: Buffer.from(svg), top: 0, left: 0 }])
		.jpeg({ quality: 82 })
		.toFile(join(out, `${sheet}${sample ? '-sample' : ''}.jpg`));
	console.log(sheet, (doc.slots ?? []).length, 'slots');
}
