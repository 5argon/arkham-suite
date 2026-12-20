// Fills each sheet's investigator block slots (`inv.<column>.<field>`) from the printed labels in
// anchors/<sheet>.json, keeping every other slot of sheets/<sheet>.json as it is (hand-marked `inv.*`
// slots such as TDC's task boxes included). A sheet opts in with an `investigatorBlock` holding what the
// labels can't tell: where the columns' last area ends (`bottom`), and `columnBottom` for a column that
// something covers lower down.
//
//   node life/scripts/campaign-log-sheets/draft-investigators.mjs [sheet ...]

import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const sharp = createRequire(import.meta.url)('sharp');

/** The sheet's image as grey pixels, with a reader of the darkest line in a box (in points): a column
 *  (`'x'`) or a row (`'y'`). Used to find the printed rules the labels sit between. */
async function inkReader(sheet, size) {
	const { data, info } = await sharp(
		join(here, '..', '..', 'static', 'image', 'campaign-log', `${sheet}.webp`)
	)
		.greyscale()
		.raw()
		.toBuffer({ resolveWithObject: true });
	const k = info.width / size[0];
	return (axis, x0, x1, y0, y1) => {
		const [a0, a1, b0, b1] = axis === 'x' ? [x0, x1, y0, y1] : [y0, y1, x0, x1];
		let best = a0;
		let darkest = Infinity;
		for (let a = Math.round(a0 * k); a <= Math.round(a1 * k); a++) {
			let sum = 0;
			let n = 0;
			for (let b = Math.round(b0 * k); b <= Math.round(b1 * k); b++) {
				const [px, py] = axis === 'x' ? [a, b] : [b, a];
				sum += data[py * info.width + px];
				n++;
			}
			if (n && sum / n < darkest) {
				darkest = sum / n;
				best = a / k;
			}
		}
		return best;
	};
}
const r1 = (v) => Math.round(v * 10) / 10;

const LABELS = {
	player: (t) => t === 'PLAYER NAME',
	investigator: (t) => t === 'INVESTIGATOR',
	xp: (t) => t === 'UNSPENT EXPERIENCE',
	trauma: (t) => t === 'TRAUMA',
	physical: (t) => t === '(Physical)',
	mental: (t) => t === '(Mental)',
	assets: (t) => t === 'EARNED STORY ASSETS/WEAKNESSES' || t === 'EARNED STORY',
	supplies: (t) => t === 'SUPPLIES',
	task: (t) => t === 'TASK/TASK PROGRESS'
};

function columns(spans, test) {
	return spans.filter((s) => test(s.text)).sort((a, b) => a.bbox[0] - b.bbox[0]);
}

async function draft(sheet) {
	const sheetPath = join(
		here,
		'..',
		'..',
		'src',
		'lib',
		'campaign',
		'log-sheet',
		'sheets',
		`${sheet}.json`
	);
	const doc = JSON.parse(readFileSync(sheetPath, 'utf8'));
	const block = doc.investigatorBlock;
	if (!block) return null;
	const { spans } = JSON.parse(readFileSync(join(here, 'anchors', `${sheet}.json`), 'utf8'));
	const cols = Object.fromEntries(Object.entries(LABELS).map(([k, t]) => [k, columns(spans, t)]));
	if (cols.player.length !== 4)
		throw new Error(`${sheet}: ${cols.player.length} PLAYER NAME labels`);

	const darkest = await inkReader(sheet, doc.size);
	const slots = [];
	for (let i = 0; i < 4; i++) {
		const P = cols.player[i];
		const I = cols.investigator[i];
		const X = cols.xp[i];
		const T = cols.trauma[i];
		const Ph = cols.physical[i];
		const Me = cols.mental[i];
		const A = cols.assets[i];
		const left = P.bbox[0];
		const gutter = block.gutter ?? 11;
		const right =
			i < 3
				? cols.player[i + 1].bbox[0] - gutter
				: left + (cols.player[1].bbox[0] - cols.player[0].bbox[0]) - gutter;
		const w = r1(right - left);
		const angle = P.angle;
		// A value sits on the rule under its label: just above the next label's top.
		const above = (next) => r1(next.bbox[1] - (block.lift ?? 3.5));
		const size = block.size ?? 9;
		slots.push({
			id: `inv.${i}.player`,
			kind: 'text',
			x: r1(left + 2),
			y: above(I),
			w,
			size,
			angle
		});
		slots.push({
			id: `inv.${i}.investigator`,
			kind: 'text',
			x: r1(left + 2),
			y: above(X),
			w,
			size,
			angle
		});
		slots.push({ id: `inv.${i}.xp`, kind: 'text', x: r1(left + 2), y: above(T), w, size, angle });
		// Trauma counts sit in the middle of their cells: between the column's edge, the line dividing
		// physical from mental and the column's other edge, and between the labels and the rule below.
		const top = Math.max(T.bbox[3], Ph.bbox[3], Me.bbox[3]) + 1;
		const rule = darkest('y', Ph.bbox[0], Me.bbox[2], top + 4, A.bbox[1] - 0.5);
		const divider = darkest('x', Ph.bbox[2] + 1, Me.bbox[0] - 1, top, rule - 2);
		const nextLeft =
			i < 3 ? cols.player[i + 1].bbox[0] : left + (cols.player[1].bbox[0] - cols.player[0].bbox[0]);
		const leftEdge = darkest('x', left - 9, left - 0.5, top, rule - 2);
		const rightEdge = darkest(
			'x',
			Math.max(Me.bbox[2] + 1, nextLeft - 14),
			nextLeft - 0.5,
			top,
			rule - 2
		);
		const traumaY = r1((top + rule) / 2 + (size + 2) * 0.36);
		slots.push({
			id: `inv.${i}.physical`,
			kind: 'text',
			x: r1((leftEdge + divider) / 2),
			y: traumaY,
			w: 30,
			size: size + 2,
			angle,
			align: 'center'
		});
		slots.push({
			id: `inv.${i}.mental`,
			kind: 'text',
			x: r1((divider + rightEdge) / 2),
			y: traumaY,
			w: 30,
			size: size + 2,
			angle,
			align: 'center'
		});
		// The assets area runs from under its label to the next labelled row, else the block's bottom.
		const assetsLabelBottom = Math.max(
			...spans
				.filter(
					(s) =>
						Math.abs(s.bbox[0] - A.bbox[0]) < 40 &&
						s.bbox[1] >= A.bbox[1] - 1 &&
						s.bbox[1] < A.bbox[1] + 15 &&
						/ASSETS|EARNED/.test(s.text)
				)
				.map((s) => s.bbox[3])
		);
		const assetsEnd = cols.supplies[i] ?? cols.task[i];
		const columnBottom = block.columnBottom?.[i] ?? block.bottom;
		const bottom = assetsEnd ? assetsEnd.bbox[1] - 6 : columnBottom;
		slots.push({
			id: `inv.${i}.assets`,
			kind: 'area',
			x: r1(left + 2),
			y: r1(assetsLabelBottom + 2),
			w,
			h: r1(bottom - assetsLabelBottom - 2),
			size: size - 1,
			angle
		});
		if (cols.supplies[i]) {
			const S = cols.supplies[i];
			slots.push({
				id: `inv.${i}.supplies`,
				kind: 'area',
				x: r1(left + 2),
				y: r1(S.bbox[3] + 2),
				w,
				h: r1(columnBottom - S.bbox[3] - 2),
				size: size - 1,
				angle
			});
		}
	}
	const made = new Set(slots.map((s) => s.id));
	const kept = (doc.slots ?? []).filter(
		(s) =>
			!made.has(s.id) &&
			!/^inv\.\d\.(player|investigator|xp|physical|mental|assets|supplies)$/.test(s.id)
	);
	doc.slots = [...slots, ...kept];
	writeFileSync(sheetPath, JSON.stringify(doc, null, '\t') + '\n');
	return slots.length;
}

const only = process.argv.slice(2);
const sheets = only.length
	? only
	: readdirSync(join(here, '..', '..', 'src', 'lib', 'campaign', 'log-sheet', 'sheets'))
			.filter((f) => f.endsWith('.json'))
			.map((f) => f.slice(0, -5));
for (const sheet of sheets) {
	const n = await draft(sheet);
	console.log(sheet, n === null ? '(no investigator block)' : `${n} investigator slots`);
}
