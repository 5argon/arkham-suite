/**
 * The guide's diagrams: one set of icons, drawn once, assembled into diagrams. Text is the site's
 * Domine, drawn as outlines (an SVG shown as an image can't load web fonts), each letter defined once
 * per diagram and reused.
 *
 * `yarn guide-diagrams` writes every diagram into its guide page's `diagrams/` folder, over the ones
 * there. `--icons <dir>` also writes each icon alone into that folder, to look at.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import opentype from 'opentype.js';
import wawoff2 from 'wawoff2';

const { values: args } = parseArgs({ options: { icons: { type: 'string' } } });
const LIFE = fileURLToPath(new URL('..', import.meta.url));

// The site's colours (life/src/app.css): primary-900 ground, primary-50 lines, primary-300 for
// quieter text, secondary-400 for what you do (Save, Open, Compile, Share).
const C = {
	bg: '#363b2c',
	line: '#f5f5f0',
	muted: '#b4bb9b',
	faint: 'rgba(245,245,240,0.45)',
	accent: '#fbbf24',
	onAccent: '#1b1e15'
};
const SW = 1.75;

// The site's text face (`Main` in app.css), by weight.
const FONT_DIR = path.join(LIFE, 'static/font');
const FONTS = {
	400: opentype.loadSync(`${FONT_DIR}/Domine-Regular.ttf`),
	600: opentype.loadSync(`${FONT_DIR}/Domine-SemiBold.ttf`),
	700: opentype.loadSync(`${FONT_DIR}/Domine-Bold.ttf`)
};

// The site's Font Awesome solid icons (life/static/fa), the same ones FaIcon shows: a player is
// `fa-user`, a play group `fa-people-group`. Drawn in a 512 box.
const faBytes = await wawoff2.decompress(
	fs.readFileSync(path.join(LIFE, 'static/fa/webfonts/fa-solid-900.woff2'))
);
const FA = opentype.parse(
	faBytes.buffer.slice(faBytes.byteOffset, faBytes.byteOffset + faBytes.byteLength)
);
const FA_ICONS = {
	'fa-user': 0xf007,
	'fa-people-group': 0xe533,
	'fa-cards-blank': 0xe4df,
	'fa-book': 0xf02d,
	'fa-comments': 0xf086,
	'fa-cloud': 0xf0c2,
	'fa-link': 0xf0c1,
	'fa-heart': 0xf004,
	'fa-trophy': 0xf091,
	'fa-list-check': 0xf0ae,
	'fa-skull': 0xf54c
};
const ICON_PATHS = new Map();
/** Each icon's centre and height in its own path, to place it by. */
const ICON_BOX = new Map();
for (const [id, cp] of Object.entries(FA_ICONS)) {
	const path = FA.charToGlyph(String.fromCodePoint(cp)).getPath(0, 448, 512);
	const b = path.getBoundingBox();
	ICON_PATHS.set(id, path.toPathData(0));
	ICON_BOX.set(id, { cx: (b.x1 + b.x2) / 2, cy: (b.y1 + b.y2) / 2, h: b.y2 - b.y1 });
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const stroke = (color = C.line, width = SW, fill = 'none') =>
	`fill="${fill}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`;

/** Every letter outline drawn so far, by id; each diagram defines the ones it uses. */
const GLYPH_PATHS = new Map();

/** How wide a line of text is. */
function textWidth(s, size, weight) {
	const font = FONTS[weight];
	const scale = size / font.unitsPerEm;
	const glyphs = font.stringToGlyphs(s);
	return glyphs.reduce(
		(w, g, i) =>
			w + g.advanceWidth * scale + (i ? font.getKerningValue(glyphs[i - 1], g) * scale : 0),
		0
	);
}

/** A line of text as Domine outlines, each letter a reference to its outline. */
function text(x, y, s, { size = 21, weight = 600, fill = C.line, anchor = 'start' } = {}) {
	const font = FONTS[weight];
	const scale = size / font.unitsPerEm;
	const glyphs = font.stringToGlyphs(s);
	const placed = [];
	let pen = 0;
	glyphs.forEach((g, i) => {
		if (i > 0) pen += font.getKerningValue(glyphs[i - 1], g) * scale;
		const id = `w${weight}-${g.index}`;
		if (!GLYPH_PATHS.has(id)) GLYPH_PATHS.set(id, g.getPath(0, 0, font.unitsPerEm).toPathData(0));
		if (g.unicode !== 32) placed.push([id, pen]);
		pen += g.advanceWidth * scale;
	});
	const x0 = anchor === 'middle' ? x - pen / 2 : anchor === 'end' ? x - pen : x;
	// Placed in font units under one scale, so each letter is a short reference.
	return (
		`<g fill="${fill}" transform="translate(${x0.toFixed(2)} ${y}) scale(${+scale.toFixed(5)})">` +
		placed.map(([id, dx]) => `<use href="#${id}" x="${Math.round(dx / scale)}"/>`).join('') +
		`</g>`
	);
}
const centred = (x, y, s, o = {}) => text(x, y, s, { anchor: 'middle', ...o });
/** Centred text broken into lines no wider than `width`, the lines 22 apart. */
function wrapped(x, y, s, width, o = {}) {
	const size = o.size ?? 21;
	const weight = o.weight ?? 600;
	const lines = [];
	for (const word of s.split(' ')) {
		const last = lines.at(-1);
		if (last && textWidth(`${last} ${word}`, size, weight) <= width)
			lines[lines.length - 1] = `${last} ${word}`;
		else lines.push(word);
	}
	return lines.map((line, i) => centred(x, y + i * 22, line, o)).join('');
}
/** A name under something. What more there is to say, the guide's text says. */
function caption(x, y, name) {
	return centred(x, y, name);
}
const note = (x, y, s, anchor = 'end') =>
	text(x, y, s, { size: 17, weight: 400, fill: C.muted, anchor });

function svg(w, h, title, body) {
	const used = [...new Set([...body.matchAll(/href="#([\w-]+)"/g)].map((m) => m[1]))];
	const defs = used
		.map((id) => `<path id="${id}" d="${GLYPH_PATHS.get(id) ?? ICON_PATHS.get(id)}"/>`)
		.join('\n');
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">
<title>${esc(title)}</title>
<defs>
${defs}
</defs>
<rect width="${w}" height="${h}" fill="${C.bg}"/>
${body}
</svg>
`;
}

// ─── Icons ────────────────────────────────────────────────────────────────────

/** A laptop, 40 × 30, for a device. */
function laptop(x, y, s = 1) {
	return `<g transform="translate(${x} ${y}) scale(${s})" ${stroke(C.line, SW / s)}>
<rect x="5" y="2" width="30" height="19" rx="2"/><path d="M1 25 H39 L36.5 29 H3.5 Z"/></g>`;
}

/** A device: a dashed box named at its top left, or centred on `labelCx` when something comes in
 *  through the left of its top edge. */
function device(x, y, w, h, name, labelCx = null) {
	const lx = labelCx === null ? x + 16 : labelCx - (38 + textWidth(name, 19, 600)) / 2;
	return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" ${stroke(C.faint, 1.5)} stroke-dasharray="7 7"/>
${laptop(lx, y + 13, 0.8)}
${text(lx + 38, y + 33, name, { size: 19 })}`;
}

/** A database: a solid box named beside a cylinder. Players, guests and play groups live in it. */
function databaseBox(x, y, w, h, name = 'Database') {
	return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" ${stroke(C.faint, 1.5)}/>
${database(x + 18, y + 14, 22, 26)}
${text(x + 52, y + 34, name, { size: 19 })}`;
}

/** A part of a database: a dashed box named at its top left, a note at its top right. */
function section(x, y, w, h, name, more = '') {
	return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" ${stroke(C.faint, 1.5)} stroke-dasharray="6 6"/>
${text(x + 16, y + 28, name, { size: 17 })}${more ? note(x + w - 16, y + 28, more) : ''}`;
}

/** A browser window, its address bar reading `address`. A narrow one keeps one dot, to fit it. */
function browser(x, y, w, h, address = 'arkham.life') {
	const narrow = w < 200;
	const dots = (narrow ? [14] : [16, 30, 44])
		.map((d) => `<circle cx="${x + d}" cy="${y + 15}" r="3.5" fill="${C.line}"/>`)
		.join('');
	const bar = narrow ? 26 : 58;
	return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" ${stroke()}/>
<path d="M${x} ${y + 30} H${x + w}" ${stroke()}/>
${dots}
<rect x="${x + bar}" y="${y + 7}" width="${w - bar - 10}" height="16" rx="8" ${stroke(C.faint, 1.2)}/>
${text(x + bar + 8, y + 19.5, address, { size: 12, weight: 400, fill: C.muted })}`;
}

/** An app window with its name in the title bar. */
function appWindow(x, y, w, h, name) {
	return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" ${stroke()}/>
<path d="M${x} ${y + 26} H${x + w}" ${stroke()}/>
${centred(x + w / 2, y + 18, name, { size: 12, weight: 400, fill: C.muted })}`;
}

/** A database: a cylinder. */
function database(x, y, w = 48, h = 56, color = C.line, dashed = false) {
	const ry = w / 6;
	const r = w / 2;
	const dash = dashed ? ' stroke-dasharray="5 6"' : '';
	return `<g ${stroke(color)}${dash}>
<ellipse cx="${x + r}" cy="${y + ry}" rx="${r}" ry="${ry}"/>
<path d="M${x} ${y + ry} V${y + h - ry} A${r} ${ry} 0 0 0 ${x + w} ${y + h - ry} V${y + ry}"/>
<path d="M${x} ${y + h / 2} A${r} ${ry} 0 0 0 ${x + w} ${y + h / 2}"/></g>`;
}

/** What a file holds, drawn small inside it. */
const GLYPHS = {
	db: (cx, cy) => database(cx - 10, cy - 12, 20, 24),
	chart: (cx, cy) =>
		`<g ${stroke()}><path d="M${cx - 11} ${cy + 11} H${cx + 11}"/>` +
		[
			[-8, 8],
			[-1, 14],
			[6, 20]
		]
			.map(([dx, h]) => `<rect x="${cx + dx}" y="${cy + 7 - h}" width="4" height="${h}" rx="1"/>`)
			.join('') +
		`</g>`,
	layers: (cx, cy) =>
		`<g ${stroke()}><path d="M${cx} ${cy - 10} L${cx + 12} ${cy - 3} L${cx} ${cy + 4} L${cx - 12} ${cy - 3} Z"/><path d="M${cx - 12} ${cy + 3} L${cx} ${cy + 10} L${cx + 12} ${cy + 3}"/></g>`,
	log: (cx, cy) =>
		`<g ${stroke()}>` +
		[
			[-9, 22],
			[-2, 22],
			[5, 22],
			[12, 14]
		]
			.map(([dy, w]) => `<path d="M${cx - 11} ${cy + dy} H${cx - 11 + w}"/>`)
			.join('') +
		`</g>`,
	json: (cx, cy) => centred(cx, cy + 7, '{ }', { size: 20 }),
	image: (cx, cy) =>
		`<g ${stroke()}><rect x="${cx - 12}" y="${cy - 10}" width="24" height="20" rx="2"/><path d="M${cx - 12} ${cy + 7} L${cx - 4} ${cy - 1} L${cx + 2} ${cy + 5} L${cx + 6} ${cy + 1} L${cx + 12} ${cy + 7}"/><circle cx="${cx + 5}" cy="${cy - 4}" r="2"/></g>`
};

/** A file, 52 × 64, with a folded corner and what it holds inside. */
function file(x, y, glyph) {
	return `<path d="M${x} ${y} H${x + 38} L${x + 52} ${y + 14} V${y + 64} H${x} Z" ${stroke()}/>
<path d="M${x + 38} ${y} V${y + 14} H${x + 52}" ${stroke()}/>
${GLYPHS[glyph](x + 26, y + 38)}`;
}

/** Drawn smaller about its centre. */
function scaled(cx, cy, s, inner) {
	return `<g transform="translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})">${inner}</g>`;
}

/** A small .ahlifepro centred on (cx, cy). */
const miniProfile = (cx, cy, s = 0.55) => scaled(cx, cy, s, file(cx - 26, cy - 32, 'chart'));

/** The points of a five-pointed star. */
function starPoints(cx, cy, r) {
	return Array.from({ length: 10 }, (_, i) => {
		const a = (Math.PI / 5) * i - Math.PI / 2;
		const rr = i % 2 ? r * 0.45 : r;
		return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`;
	}).join(' ');
}

/** A compiled profile page: stars over a few bars. */
function profilePage(cx, cy) {
	const star = (sx, sy, r) => `<polygon points="${starPoints(sx, sy, r)}" ${stroke(C.line, 1.5)}/>`;
	const bars = [18, 30, 12, 24]
		.map(
			(h, i) =>
				`<rect x="${cx - 30 + i * 16}" y="${cy + 26 - h}" width="10" height="${h}" rx="1.5" ${stroke(C.line, 1.5)}/>`
		)
		.join('');
	return `${star(cx - 20, cy - 22, 9)}${star(cx, cy - 22, 9)}${star(cx + 20, cy - 22, 9)}
<path d="M${cx - 36} ${cy + 26} H${cx + 36}" ${stroke(C.line, 1.5)}/>${bars}`;
}

/** A Font Awesome icon, `size` tall, centred on (cx, cy). */
function faIcon(id, cx, cy, size, fill) {
	const box = ICON_BOX.get(id);
	const k = size / box.h;
	return `<use href="#${id}" fill="${fill}" transform="translate(${(cx - box.cx * k).toFixed(2)} ${(cy - box.cy * k).toFixed(2)}) scale(${k.toFixed(4)})"/>`;
}

/** A deck: Font Awesome's blank cards. */
const deck = (cx, cy, size = 40, fill = C.line) => faIcon('fa-cards-blank', cx, cy, size, fill);
/** A campaign: Font Awesome's book, as its log. */
const campaignIcon = (cx, cy, size = 24) => faIcon('fa-book', cx, cy, size, C.line);

/** A white arrow for "becomes", not something you do. */
function thinArrow(x1, y1, x2, y2) {
	const a = Math.atan2(y2 - y1, x2 - x1);
	const head = [
		[x2, y2],
		[x2 - 8 * Math.cos(a - 0.5), y2 - 8 * Math.sin(a - 0.5)],
		[x2 - 8 * Math.cos(a + 0.5), y2 - 8 * Math.sin(a + 0.5)]
	]
		.map((p) => p.map((v) => v.toFixed(1)).join(','))
		.join(' ');
	return `<path d="M${x1} ${y1} L${x2 - 4 * Math.cos(a)} ${y2 - 4 * Math.sin(a)}" ${stroke(C.line, 1.5)}/>
<polygon points="${head}" fill="${C.line}"/>`;
}

/** A player: the person icon with their letter under it. A starred one wears a star; a guest is
 *  faint. */
function person(cx, cy, letter, { size = 40, starred = false, guest = false } = {}) {
	const badge = starred
		? `<polygon points="${starPoints(cx + size * 0.5, cy - size * 0.38, size * 0.22)}" fill="${C.line}" stroke="${C.bg}" stroke-width="2" stroke-linejoin="round"/>`
		: '';
	return `${faIcon('fa-user', cx + size * 0.06, cy, size, guest ? C.faint : C.line)}${badge}
${centred(cx, cy + size / 2 + 22, letter, { size: 17, fill: guest ? C.muted : C.line })}`;
}

/** A play group: the people-group icon. */
const groupIcon = (cx, cy, size = 38) => faIcon('fa-people-group', cx, cy, size, C.line);

/** Settings: three sliders. */
function sliders(cx, cy) {
	return [
		[-16, -8],
		[0, 10],
		[16, -2]
	]
		.map(
			([dy, knob]) =>
				`<path d="M${cx - 26} ${cy + dy} H${cx + 26}" ${stroke()}/><circle cx="${cx + knob}" cy="${cy + dy}" r="5.5" ${stroke(C.line, SW, C.bg)}/>`
		)
		.join('\n');
}

/** A few questions in steps: the first done, the second current, the third to come. */
function steps(cx, cy) {
	const r = 12;
	const xs = [cx - 38, cx, cx + 38];
	const line = (a, b, color) => `<path d="M${a + r} ${cy} H${b - r}" ${stroke(color)}/>`;
	return `${line(xs[0], xs[1], C.line)}${line(xs[1], xs[2], C.faint)}
<circle cx="${xs[0]}" cy="${cy}" r="${r}" fill="${C.line}"/>
<path d="M${xs[0] - 5} ${cy} L${xs[0] - 1.5} ${cy + 4} L${xs[0] + 5.5} ${cy - 4.5}" ${stroke(C.bg, 2.25)}/>
<circle cx="${xs[1]}" cy="${cy}" r="${r}" ${stroke()}/>${centred(xs[1], cy + 5.5, '2', { size: 15 })}
<circle cx="${xs[2]}" cy="${cy}" r="${r}" ${stroke(C.faint)}/>${centred(xs[2], cy + 5.5, '3', { size: 15, weight: 400, fill: C.muted })}`;
}

/** An amber line from (x1, y1) with an arrowhead at (x2, y2). */
function arrowLine(x1, y1, x2, y2) {
	const a = Math.atan2(y2 - y1, x2 - x1);
	const head = [
		[x2, y2],
		[x2 - 10 * Math.cos(a - 0.45), y2 - 10 * Math.sin(a - 0.45)],
		[x2 - 10 * Math.cos(a + 0.45), y2 - 10 * Math.sin(a + 0.45)]
	]
		.map((p) => p.map((v) => v.toFixed(1)).join(','))
		.join(' ');
	return `<path d="M${x1} ${y1} L${x2 - 5 * Math.cos(a)} ${y2 - 5 * Math.sin(a)}" ${stroke(C.accent, 2.25)}/>
<polygon points="${head}" fill="${C.accent}"/>`;
}

/** The verb of an arrow, on it. */
function pill(cx, cy, verb) {
	const w = textWidth(verb, 17, 700) + 26;
	return `<rect x="${(cx - w / 2).toFixed(1)}" y="${cy - 14}" width="${w.toFixed(1)}" height="28" rx="14" fill="${C.accent}"/>
${centred(cx, cy + 6, verb, { size: 17, weight: 700, fill: C.onAccent })}`;
}

/** Something you do: an arrow with its verb on it, halfway or `at` along it. */
function action(x1, y1, x2, y2, verb, at = 0.5) {
	return arrowLine(x1, y1, x2, y2) + pill(x1 + (x2 - x1) * at, y1 + (y2 - y1) * at, verb);
}

// ─── Getting Started ──────────────────────────────────────────────────────────

const diagrams = {
	'tool-not-service': svg(
		640,
		280,
		'arkham.life runs in the browser on your device. There is nothing to install.',
		`${device(24, 24, 592, 232, 'Your device')}
${browser(110, 72, 420, 160)}
${caption(320, 174, 'arkham.life runs here')}`
	),

	'one-browser': svg(
		640,
		330,
		'The database lives in the browser you made it in, here Chrome. Firefox on the same device does not see it.',
		`${device(24, 24, 592, 282, 'Your device')}
${browser(56, 72, 256, 172)}
${database(160, 129)}
${caption(184, 217, 'Database')}
${caption(184, 276, 'Chrome')}
${browser(328, 72, 256, 172)}
${database(432, 129, 48, 56, C.faint, true)}
${caption(456, 276, 'Firefox')}`
	),

	'save-and-open': svg(
		640,
		300,
		'Save writes the in-browser database to an .ahlifedb file on your device. Load reads it back.',
		`${device(24, 24, 592, 252, 'Your device')}
${browser(56, 72, 264, 180)}
${database(164, 132)}
${caption(188, 222, 'In-browser database')}
${action(330, 141, 462, 141, 'Save')}
${action(462, 183, 330, 183, 'Load')}
${file(474, 130, 'db')}
${caption(500, 222, '.ahlifedb')}`
	),

	'compile-and-share': svg(
		640,
		424,
		'Compile turns your database into an .ahlifepro file. Share the file, and anyone opens it on arkham.life to see the profile.',
		`${device(24, 24, 290, 376, 'Your device')}
${browser(48, 72, 242, 150)}
${database(147, 122, 44, 50)}
${caption(169, 206, 'Database')}
${action(169, 230, 169, 288, 'Compile')}
${file(143, 294, 'chart')}
${caption(169, 382, '.ahlifepro')}
${device(326, 24, 290, 376, 'Your or their device')}
${browser(350, 72, 242, 150)}
${profilePage(471, 146)}
${caption(471, 206, 'Profile page')}
${file(445, 294, 'chart')}
${caption(471, 382, '.ahlifepro')}
${action(471, 288, 471, 230, 'Open')}
${action(203, 326, 437, 326, 'Share')}`
	),

	'photoshop-analogy': svg(
		640,
		392,
		'Photoshop keeps your work on a canvas, saves it as .psd and exports a .png to share. arkham.life keeps it in the in-browser database, saves it as .ahlifedb and compiles an .ahlifepro to share.',
		`<g transform="translate(0 -36)">
${text(24, 80, 'Photoshop', { size: 19 })}
<path d="M24 92 H616" ${stroke(C.faint, 1.2)}/>
${appWindow(50, 108, 120, 84, 'Photoshop')}
${GLYPHS.layers(110, 160)}
${caption(110, 220, 'Canvas')}
${file(294, 118, 'layers')}
${caption(320, 220, '.psd')}
${file(504, 118, 'image')}
${caption(530, 220, '.png')}
${action(180, 150, 284, 150, 'Save')}
${action(356, 150, 494, 150, 'Export')}
${text(24, 268, 'arkham.life', { size: 19 })}
<path d="M24 280 H616" ${stroke(C.faint, 1.2)}/>
${browser(50, 296, 120, 84)}
${database(96, 336, 28, 34)}
${file(294, 306, 'db')}
${file(504, 306, 'chart')}
${action(180, 338, 284, 338, 'Save')}
${action(356, 338, 494, 338, 'Compile')}
${caption(110, 408, 'Database')}
${caption(320, 408, '.ahlifedb')}
${caption(530, 408, '.ahlifepro')}
</g>`
	)
};

// ─── Database, Players & Play Groups ──────────────────────────────────────────

const PLAYERS = ['A', 'B', 'C', 'D', 'E'];
const CODE = 'XYZ-234-567';

/** A row of players, each compiling to their own .ahlifepro under them. */
function compilingRow(xs, y, letters, optionsOf = () => ({})) {
	return letters
		.map(
			(p, i) => `${person(xs[i], y, p, optionsOf(i))}
${arrowLine(xs[i], y + 52, xs[i], y + 74)}
${miniProfile(xs[i], y + 96)}`
		)
		.join('\n');
}
const FIVE = [120, 220, 320, 420, 520];

function playersAndGuests() {
	return svg(
		640,
		474,
		'Players and guests both live in the database. Each player compiles to their own .ahlifepro, and starred players show first. Guests get no profile. Make them a player turns a guest into a player, and Remove makes a player a guest.',
		`${databaseBox(16, 16, 608, 442)}
${section(40, 64, 560, 184, 'Players')}
${compilingRow(FIVE, 118, PLAYERS, (i) => ({ starred: i < 4 }))}
${action(220, 254, 220, 312, 'Remove')}
${action(420, 312, 420, 254, 'Make them a player')}
${section(40, 318, 560, 124, 'Guests')}
${person(270, 372, 'F', { guest: true })}
${person(370, 372, 'G', { guest: true })}`
	);
}

const setupDiagrams = {
	'questions-to-settings': svg(
		640,
		410,
		'A new database asks a few questions. The answers set up one Compile Settings, used for every player: each player compiles with it into their own .ahlifepro.',
		`<g transform="translate(0 -40)">
<path d="M320 90 V350" ${stroke(C.accent, 2.25)}/>
${[90, 185, 280]
	.map(
		(y, i) => `${person(100, y, 'ABC'[i])}
${action(128, y, 514, y, 'Compile')}
${miniProfile(545, y, 0.7)}`
	)
	.join('\n')}
${steps(100, 372)}
${caption(100, 424, 'A few questions')}
${action(152, 372, 284, 372, 'Answer')}
${sliders(320, 372)}
${caption(320, 424, 'Compile Settings')}
</g>`
	),

	'players-and-guests': playersAndGuests(),

	'play-groups': svg(
		640,
		550,
		'Inside the database, players A to E are in three play groups: Home (A and B), The Usual Group (A, B, C and D) and New Year with Cousin (A, B and E). A player can be in many groups. Each player and each group compiles to its own .ahlifepro.',
		`${databaseBox(16, 16, 608, 518)}
${section(40, 64, 560, 184, 'Players')}
${compilingRow(FIVE, 118, PLAYERS)}
${section(40, 264, 560, 254, 'Play groups')}
${[
	['Home', 'A, B'],
	['The Usual Group', 'A, B, C, D'],
	['New Year with Cousin', 'A, B, E']
]
	.map(([name, members], g) => {
		const x = 56 + g * 180;
		const cx = x + 83;
		return `<rect x="${x}" y="304" width="166" height="198" rx="10" ${stroke(C.faint, 1.5)}/>
${groupIcon(cx, 336)}
${wrapped(cx, 378, name, 146, { size: 17 })}
${centred(cx, 424, members, { size: 15, weight: 400, fill: C.muted })}
${arrowLine(cx, 434, cx, 456)}
${miniProfile(cx, 476)}`;
	})
	.join('\n')}`
	),

	'campaigns-to-another-database': svg(
		640,
		836,
		"E's player code is changed to match theirs. The campaign A, B and E played is exported as an .ahlifecam and imported into E's database: E matches by player code, and A and B come in as guests.",
		`${databaseBox(16, 16, 608, 300, 'Your database')}
${section(40, 64, 270, 232, 'Players')}
${person(95, 128, 'A', { size: 34 })}
${person(175, 128, 'B', { size: 34 })}
${person(255, 128, 'C', { size: 34 })}
${person(135, 214, 'D', { size: 34 })}
${person(215, 214, 'E', { size: 34 })}
${centred(215, 276, CODE, { size: 13 })}
${section(326, 64, 274, 232, 'Campaign Archive')}
<rect x="346" y="100" width="234" height="180" rx="10" ${stroke(C.faint, 1.5)}/>
${campaignIcon(463, 128)}
${centred(463, 160, 'Campaign', { size: 15 })}
${person(403, 210, 'A', { size: 34 })}
${person(463, 210, 'B', { size: 34 })}
${person(523, 210, 'E', { size: 34 })}
${action(463, 284, 463, 382, 'Export', 0.5)}
${file(437, 388, 'log')}
${text(420, 426, '.ahlifecam', { anchor: 'end' })}
${action(463, 458, 463, 562, 'Import', 0.36)}
${databaseBox(16, 520, 608, 300, "E's database")}
${section(40, 568, 270, 130, 'Players')}
${person(95, 624, 'E', { size: 34 })}
${person(175, 624, 'F', { size: 34 })}
${person(255, 624, 'G', { size: 34 })}
${centred(95, 684, CODE, { size: 13 })}
${section(40, 710, 270, 94, 'Guests')}
${person(175, 752, 'A', { size: 34, guest: true })}
${person(255, 752, 'B', { size: 34, guest: true })}
${section(326, 568, 274, 236, 'Campaign Archive')}
<rect x="346" y="604" width="234" height="180" rx="10" ${stroke(C.faint, 1.5)}/>
${campaignIcon(463, 632)}
${centred(463, 664, 'Campaign', { size: 15 })}
${person(403, 714, 'A', { size: 34, guest: true })}
${person(463, 714, 'B', { size: 34, guest: true })}
${person(523, 714, 'E', { size: 34 })}`
	)
};

// ─── Decks from arkham.build ──────────────────────────────────────────────────

/** Where a deck was built: arkhamdb.com or arkham.build. Neither is amber, which is for actions. */
const SRC = { db: '#7dd3fc', build: '#c4b5fd' };

/** How wide one deck is drawn: its versions side by side, framed when it was upgraded. */
const unitWidth = (versions, size) =>
	versions > 1 ? size * 0.5 + size + (versions - 1) * size * 1.2 : size;

/** One deck: a lone icon when never upgraded, else every version in a frame, one unit. */
function unit(x, cy, versions, color, size = 20) {
	const icons = Array.from({ length: versions }, (_, i) =>
		deck(x + (versions > 1 ? size * 0.25 : 0) + size / 2 + i * size * 1.2, cy, size, color)
	).join('');
	if (versions === 1) return icons;
	const pad = size * 0.3;
	return `<rect x="${x}" y="${cy - size / 2 - pad}" width="${unitWidth(versions, size)}" height="${size + pad * 2}" rx="${size * 0.3}" ${stroke(color, 1.5)} stroke-opacity="0.7"/>${icons}`;
}

/** Decks in a row from x, `gap` apart; each `[versions, colour]`. */
function units(x, cy, list, size = 20, gap = 12) {
	let at = x;
	return list
		.map(([versions, color]) => {
			const out = unit(at, cy, versions, color, size);
			at += unitWidth(versions, size) + gap;
			return out;
		})
		.join('\n');
}
/** How wide such a row is. */
const unitsWidth = (list, size = 20, gap = 12) =>
	list.reduce((w, [v]) => w + unitWidth(v, size), 0) + gap * (list.length - 1);
/** The row centred on cx. */
const unitsCentred = (cx, cy, list, size = 20, gap = 12) =>
	units(cx - unitsWidth(list, size, gap) / 2, cy, list, size, gap);

const DB_DECKS = [
	[3, SRC.db],
	[2, SRC.db],
	[1, SRC.db]
];
const BUILD_DECKS = [
	[2, SRC.build],
	[1, SRC.build],
	[1, SRC.build]
];

/** A file's outline at any size, its corner folded. */
const bigFile = (
	x,
	y,
	w,
	h
) => `<path d="M${x} ${y} H${x + w - 24} L${x + w} ${y + 24} V${y + h} H${x} Z" ${stroke()}/>
<path d="M${x + w - 24} ${y} V${y + 24} H${x + w}" ${stroke()}/>`;

const buildDiagrams = {
	'arkham-build-export': svg(
		640,
		456,
		'arkham.build shows its own decks, and once connected to arkhamdb.com, your decks there too. Export puts every deck, with its whole upgrade chain, in one .json file. A framed deck is one deck and its upgrades.',
		`${browser(24, 24, 230, 150, 'arkhamdb.com')}
${unitsCentred(139, 114, DB_DECKS)}
${centred(139, 206, 'arkhamdb.com', { fill: SRC.db })}
${action(262, 114, 378, 114, 'Connect')}
${browser(386, 24, 230, 150, 'arkham.build')}
${unitsCentred(501, 90, BUILD_DECKS)}
${unitsCentred(501, 138, DB_DECKS)}
${centred(501, 206, 'arkham.build', { fill: SRC.build })}
${action(501, 222, 501, 280, 'Export')}
${bigFile(24, 286, 592, 150)}
${text(48, 320, '{ }  .json', { size: 19 })}
${unitsCentred(320, 382, [...BUILD_DECKS, ...DB_DECKS], 24, 18)}`
	),

	'decks-in-database': svg(
		640,
		670,
		"The .json holds every deck. Decks never upgraded were likely never played, and the import can leave them out. Inside the database, imported decks become detached decks, which belong to no campaign. Campaigns in the Campaign Archive hold their own decks, and the import doesn't touch them. A compiled profile counts decks from both.",
		`${bigFile(24, 16, 226, 144)}
${text(40, 44, '{ }  .json', { size: 17 })}
${units(49, 86, [
	[2, SRC.build],
	[1, SRC.build],
	[3, SRC.db]
])}
${units(78, 128, [
	[1, SRC.build],
	[2, SRC.db],
	[1, SRC.db]
])}
${action(258, 100, 422, 100, 'Leave out')}
${section(430, 40, 186, 96, 'Never upgraded')}
<g opacity="0.4">${units(
			480 - 10,
			102,
			[
				[1, SRC.build],
				[1, SRC.build],
				[1, SRC.db]
			],
			20,
			23
		)}</g>
${databaseBox(16, 210, 608, 270)}
${section(40, 264, 260, 200, 'Detached decks')}
${unitsCentred(170, 384, [
	[2, SRC.build],
	[3, SRC.db]
])}
${unitsCentred(170, 430, [[2, SRC.db]])}
${action(220, 168, 220, 348, 'Import', 0.1)}
${section(316, 264, 284, 200, 'Campaign Archive')}
${[390, 526]
	.map(
		(cx) => `<rect x="${cx - 62}" y="306" width="124" height="140" rx="10" ${stroke(C.faint, 1.5)}/>
${campaignIcon(cx, 334)}
${centred(cx, 370, 'Campaign', { size: 15 })}
${unitsCentred(cx, 412, [[2, C.line]])}`
	)
	.join('\n')}
<path d="M170 464 V506 H458 V464" ${stroke(C.accent, 2.25)}/>
${action(314, 506, 314, 580, 'Compile')}
${file(288, 586, 'chart')}
${text(356, 624, '.ahlifepro')}
`
	)
};

// ─── Viewing and Sharing Your Profile ─────────────────────────────────────────

/** A share link: the link icon and its words, in a rounded chip. */
function linkChip(cx, cy, label) {
	const w = textWidth(label, 17, 600) + 58;
	return `<rect x="${cx - w / 2}" y="${cy - 17}" width="${w}" height="34" rx="17" ${stroke()}/>
${faIcon('fa-link', cx - w / 2 + 24, cy, 16, C.line)}
${text(cx - w / 2 + 42, cy + 6, label, { size: 17 })}`;
}

const profileDiagrams = {
	'viewing-is-compiling': svg(
		640,
		244,
		'Viewing a profile compiles it in the browser and shows it. It compiles again only when the database changed since the last time.',
		`${browser(24, 24, 592, 196)}
${database(76, 92)}
${caption(100, 186, 'Database')}
${action(140, 120, 468, 120, 'Compile and View')}
${profilePage(532, 118)}
${caption(532, 186, 'Profile page')}`
	),

	'sharing-a-profile': svg(
		640,
		620,
		'Send the .ahlifepro in a chat app and your friend downloads it and opens it on arkham.life. Or upload it to Google Drive or Dropbox: its share link opens the profile on arkham.life at once, and that page has an address anyone can open.',
		`${device(210, 16, 220, 124, 'Your device')}
${file(294, 64, 'chart')}
${action(292, 146, 176, 196, 'Send')}
${action(348, 146, 464, 196, 'Upload')}
${faIcon('fa-comments', 160, 226, 40, C.line)}
${caption(160, 274, 'Chat app')}
${faIcon('fa-cloud', 480, 226, 40, C.line)}
${caption(480, 274, 'Google Drive, Dropbox')}
${thinArrow(160, 286, 160, 366)}
${thinArrow(480, 286, 480, 382)}
${device(24, 326, 592, 278, 'Their device', 320)}
${file(134, 372, 'chart')}
${linkChip(480, 404, 'Share link')}
${action(160, 442, 160, 486, 'Open')}
${action(480, 424, 480, 486, 'Open')}
${browser(48, 492, 224, 96)}
${scaled(160, 556, 0.5, profilePage(160, 556))}
${browser(368, 492, 224, 96, 'arkham.life/p/...')}
${scaled(480, 556, 0.5, profilePage(480, 556))}`
	)
};

// ─── Recording Campaigns ──────────────────────────────────────────────────────

const campaignDiagrams = {
	'attach-and-count': svg(
		640,
		548,
		"A campaign's deck can be the same deck as a detached deck you imported. Attach moves it into the campaign, so it counts once. A compiled profile counts the decks in campaigns and the detached decks alike.",
		`${databaseBox(16, 16, 608, 330)}
${section(40, 70, 260, 260, 'Detached decks')}
${unitsCentred(170, 140, [[2, SRC.build]])}
<g opacity="0.35">${unitsCentred(170, 200, [[3, SRC.db]])}</g>
${unitsCentred(170, 260, [[2, SRC.db]])}
${section(316, 70, 284, 260, 'Campaign Archive')}
<rect x="356" y="110" width="204" height="196" rx="10" ${stroke(C.faint, 1.5)}/>
${campaignIcon(458, 140)}
${centred(458, 178, 'Campaign', { size: 15 })}
${unitsCentred(458, 222, [[2, C.line]])}
${unitsCentred(458, 268, [[3, SRC.db]])}
${action(214, 200, 410, 262, 'Attach')}
<path d="M170 330 V380 H458 V330" ${stroke(C.accent, 2.25)}/>
${action(314, 380, 314, 454, 'Compile')}
${file(288, 460, 'chart')}
${text(356, 498, '.ahlifepro')}`
	)
};

// ─── The database from above, one part highlighted ────────────────────────────

/** The highlight of the part a page is about. Not amber, which is for actions. */
const HL = '#5eead4';

/** A part of the map: a dashed box, or lit in the highlight when it is the page's. */
function part(x, y, w, h, name, on) {
	if (!on) return section(x, y, w, h, name);
	return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="rgba(94,234,212,0.12)" stroke="${HL}" stroke-width="2.25"/>
${text(x + 16, y + 28, name, { size: 17, fill: HL })}`;
}

/** Everything a database holds, and the profiles compiled from it; `on` lights one part. */
function databaseMap(on = null) {
	return `${databaseBox(16, 16, 608, 360)}
${part(40, 64, 270, 140, 'Players & play groups', on === 'players')}
${person(84, 128, 'A', { size: 30 })}${person(140, 128, 'B', { size: 30 })}${person(196, 128, 'C', { size: 30 })}
${groupIcon(262, 128, 30)}
${part(326, 64, 274, 140, 'Compile Settings', on === 'settings')}
${sliders(463, 142)}
${part(40, 220, 270, 140, 'Campaign Archive', on === 'archive')}
${[100, 175, 250].map((x) => `${campaignIcon(x, 282, 28)}${deck(x, 326, 22)}`).join('')}
${part(326, 220, 274, 140, 'Detached decks', on === 'decks')}
${[400, 463, 526].map((x) => deck(x, 300, 30)).join('')}
${action(320, 384, 320, 440, 'Compile')}
${part(40, 448, 560, 96, 'Profiles', on === 'profiles')}
${[215, 285, 355, 425].map((x) => miniProfile(x, 502)).join('')}`;
}
const MAP_TITLE =
	'A database holds players and play groups, one Compile Settings, the Campaign Archive and detached decks. Profiles are compiled from it.';
const map = (on, what) => svg(640, 560, what ? `${MAP_TITLE} ${what}` : MAP_TITLE, databaseMap(on));

// ─── Concepts ─────────────────────────────────────────────────────────────────

/** A dashed arrow that can't be taken, crossed out halfway. */
function blockedArrow(x1, y, x2) {
	const dir = Math.sign(x2 - x1);
	const mx = (x1 + x2) / 2;
	return `<path d="M${x1} ${y} H${x2 - dir * 8}" ${stroke(C.faint, 1.5)} stroke-dasharray="6 6"/>
<polygon points="${x2},${y} ${x2 - dir * 10},${y - 5} ${x2 - dir * 10},${y + 5}" fill="${C.faint}"/>
<circle cx="${mx}" cy="${y}" r="11" ${stroke(C.line, 1.5, C.bg)}/>
<path d="M${mx - 4.5} ${y - 4.5} L${mx + 4.5} ${y + 4.5} M${mx + 4.5} ${y - 4.5} L${mx - 4.5} ${y + 4.5}" ${stroke(C.line, 1.75)}/>`;
}

const CODES = { A: 'ABC-2DE-FGH', B: 'JKL-3MN-PQR', C: CODE };
/** A player or guest with their player code under their letter. */
function coded(cx, cy, letter, { guest = false, code = CODES[letter], fill } = {}) {
	return `${person(cx, cy, letter, { size: 34, guest })}
${centred(cx, cy + 57, code, { size: 13, fill: fill ?? (guest ? C.muted : C.line) })}`;
}

/** A player with the sub-profiles set on them, compiling into one .ahlifepro that holds their own
 *  profile and every sub-profile. `subs` are `[name, 'group' | 'player']`; the row is 220 tall from
 *  `y`. */
function subProfileRow(y, owner, subs) {
	const held = [owner, ...subs.map(([name]) => name)];
	return `${person(56, y + 86, owner)}
<path d="M80 ${y + 86} H96" ${stroke(C.faint, 1.5)}/>
${section(96, y, 180, 220, `Sub-profiles of ${owner}`)}
${subs
	.map(([name, kind], i) => {
		const cy = y + 72 + i * 88;
		return kind === 'group'
			? `${groupIcon(186, cy)}${wrapped(186, cy + 42, name, 160, { size: 15 })}`
			: person(186, cy, name);
	})
	.join('')}
${action(290, y + 110, 404, y + 110, 'Compile')}
${bigFile(412, y + 4, 204, 212)}
${text(428, y + 32, `${owner}'s .ahlifepro`, { size: 15 })}
${held
	.map((name, i) => {
		const ry = y + 76 + i * 50;
		return `${miniProfile(450, ry, 0.5)}${text(474, ry + 5, name, { size: 15 })}`;
	})
	.join('')}`;
}

/** Sub-profiles are a setting on each player: A's and B's differ, and each compiles into its own
 *  .ahlifepro. */
const subProfiles = () => `${databaseBox(16, 16, 268, 528)}
${subProfileRow(64, 'A', [
	['Home', 'group'],
	['B', 'player']
])}
${subProfileRow(300, 'B', [
	['The Usual Group', 'group'],
	['C', 'player']
])}`;

/** A play group compiling with its members as sub-profiles: whoever opens the .ahlifepro sees the
 *  group first, and the switch leads to each member. */
function groupSubProfiles() {
	const name = 'The Usual Group';
	const members = ['A', 'B', 'C', 'D'];
	return `${databaseBox(16, 16, 288, 284)}
${groupIcon(70, 156)}
${wrapped(70, 198, name, 90, { size: 15 })}
<path d="M98 156 H122" ${stroke(C.faint, 1.5)}/>
${section(122, 64, 168, 220, 'Sub-profiles')}
${members.map((m, i) => person(168 + (i % 2) * 76, 130 + Math.floor(i / 2) * 92, m)).join('')}
${action(312, 158, 440, 158, 'Compile')}
${bigFile(448, 16, 176, 284)}
${text(464, 44, '.ahlifepro', { size: 15 })}
${[name, ...members]
	.map((m, i) => {
		const y = 82 + i * 44;
		return `${miniProfile(482, y, 0.5)}${text(506, y + 5, m, { size: i ? 15 : 13 })}`;
	})
	.join('')}
${action(536, 308, 536, 370, 'Open')}
${browser(16, 378, 608, 206, 'arkham.life/p/opened/...')}
${groupIcon(124, 438, 30)}
${centred(124, 474, name, { size: 15 })}
${profilePage(124, 530)}
${action(208, 490, 388, 490, 'Switch')}
${members
	.map((m, i) => {
		const x = 426 + i * 50;
		return `${person(x, 440, m, { size: 26 })}${scaled(x, 530, 0.5, profilePage(x, 530))}`;
	})
	.join('')}`;
}

const conceptsIndexDiagrams = { 'database-map': map(null) };

const conceptDatabaseDiagrams = {
	'campaigns-to-profiles': svg(
		640,
		586,
		'Campaign logs are recorded into the Campaign Archive of one database. It compiles a profile for each player, and one for their play group.',
		`${[220, 320, 420].map((x) => campaignIcon(x, 56, 40)).join('')}
${caption(320, 112, 'Campaign logs')}
${action(320, 124, 320, 180, 'Record')}
${databaseBox(16, 188, 608, 382)}
${section(40, 236, 560, 110, 'Campaign Archive')}
${[240, 320, 400].map((x) => campaignIcon(x, 300, 32)).join('')}
${section(40, 362, 560, 192, 'Players & play groups')}
${compilingRow([150, 250, 350], 420, ['A', 'B', 'C'])}
${groupIcon(480, 420)}
${centred(480, 462, 'A, B, C', { size: 17 })}
${arrowLine(480, 472, 480, 494)}
${miniProfile(480, 516)}`
	),

	'cleanup-and-load': svg(
		640,
		440,
		'Save writes the in-browser database to an .ahlifedb on your device. A browser cleanup can wipe the in-browser database without warning. Load brings it back from the file.',
		`${device(24, 24, 592, 392, 'Your device')}
${browser(48, 72, 210, 150)}
${database(131, 122, 44, 50)}
${caption(153, 206, 'Database')}
${action(266, 147, 374, 147, 'Wipe')}
${browser(382, 72, 210, 150)}
${database(465, 122, 44, 50, C.faint, true)}
${action(153, 230, 286, 322, 'Save')}
${file(294, 300, 'db')}
${caption(320, 392, '.ahlifedb')}
${action(354, 322, 487, 230, 'Load')}`
	),

	'save-in-place': svg(
		640,
		400,
		'In Chrome and Edge on a computer, Save writes into the same .ahlifedb every time. In Safari, Firefox and on phones, each Save downloads a new .ahlifedb.',
		`${browser(40, 24, 260, 130)}
${database(148, 79, 44, 50)}
${caption(170, 190, 'Chrome, Edge')}
${action(170, 206, 170, 262, 'Save')}
${file(144, 270, 'db')}
${caption(170, 362, '.ahlifedb')}
${browser(340, 24, 260, 130)}
${database(448, 79, 44, 50)}
${caption(470, 190, 'Safari, Firefox, phones')}
${action(470, 206, 470, 262, 'Save')}
${section(340, 270, 260, 110, 'Downloads')}
${[410, 470, 530].map((x) => scaled(x, 340, 0.62, file(x - 26, 308, 'db'))).join('')}`
	)
};

const conceptFileDiagrams = {
	'three-file-types': svg(
		640,
		420,
		'Save and Load move the whole database to and from an .ahlifedb. Export puts campaigns in an .ahlifecam for another database to import. Compile makes an .ahlifepro, a profile to view.',
		`${browser(24, 24, 240, 380)}
${database(122, 187, 44, 50)}
${caption(144, 271, 'Database')}
${action(272, 56, 486, 56, 'Save')}
${action(486, 96, 272, 96, 'Load')}
${file(494, 44, 'db')}
${caption(520, 136, '.ahlifedb')}
${action(272, 206, 486, 206, 'Export')}
${file(494, 174, 'log')}
${caption(520, 266, '.ahlifecam')}
${action(272, 336, 486, 336, 'Compile')}
${file(494, 304, 'chart')}
${caption(520, 396, '.ahlifepro')}`
	),

	'compile-one-way': svg(
		640,
		260,
		'Compile reads the campaigns and decks in the database into a profile. Nothing in an .ahlifepro loads back into a database.',
		`${databaseBox(16, 16, 290, 228)}
${[96, 161, 226].map((x) => campaignIcon(x, 120, 32)).join('')}
${[96, 161, 226].map((x) => deck(x, 192, 34)).join('')}
${action(314, 110, 444, 110, 'Compile')}
${file(470, 78, 'chart')}
${caption(496, 172, '.ahlifepro')}
${blockedArrow(444, 142, 314)}`
	)
};

const conceptPlayerDiagrams = {
	'database-map-players': map('players', 'This page is about the players and play groups.'),

	'player-codes': svg(
		640,
		510,
		"You keep A and B as players and C as a guest. C's own database keeps C as a player and A and B as guests. Each person has the same player code in both, so a campaign exported as .ahlifecam comes in matched.",
		`${databaseBox(16, 16, 296, 340, 'Your database')}
${section(32, 64, 264, 134, 'Players')}
${coded(100, 124, 'A')}${coded(228, 124, 'B')}
${section(32, 210, 264, 130, 'Guests')}
${coded(164, 270, 'C', { guest: true })}
${databaseBox(328, 16, 296, 340, "C's database")}
${section(344, 64, 264, 134, 'Players')}
${coded(476, 124, 'C')}
${section(344, 210, 264, 130, 'Guests')}
${coded(412, 270, 'A', { guest: true })}${coded(540, 270, 'B', { guest: true })}
${action(164, 364, 288, 430, 'Export')}
${file(294, 398, 'log')}
${caption(320, 490, '.ahlifecam')}
${action(352, 430, 476, 364, 'Import')}`
	),

	'players-and-guests': playersAndGuests(),

	'change-code': svg(
		640,
		400,
		'C got a new player code when you added them. Change player code to the one C has in their own database, and everything C played follows.',
		`${databaseBox(16, 16, 608, 190, 'Your database')}
${coded(120, 112, 'C', { guest: true, code: 'QRS-789-JKL' })}
${action(190, 112, 430, 112, 'Change player code')}
${coded(500, 112, 'C', { guest: true, fill: C.line })}
<path d="M500 178 V286" ${stroke(C.faint, 1.5)} stroke-dasharray="5 6"/>
${databaseBox(16, 222, 608, 160, "C's database")}
${coded(500, 310, 'C')}`
	),

	'group-references': svg(
		640,
		460,
		"Play groups point at players. A and B are in both Home and The Usual Group, and C only in the second. Each group compiles to its own .ahlifepro, and campaigns don't change.",
		`${databaseBox(16, 16, 608, 428)}
${section(40, 64, 560, 130, 'Players')}
${person(220, 124, 'A')}${person(320, 124, 'B')}${person(420, 124, 'C')}
${section(40, 228, 560, 200, 'Play groups')}
${[
	[190, 'Home', [220, 320]],
	[450, 'The Usual Group', [220, 320, 420]]
]
	.map(
		([
			cx,
			name,
			members
		]) => `${members.map((px) => `<path d="M${px} 176 L${cx} 268" ${stroke(C.faint, 1.5)}/>`).join('')}
<rect x="${cx - 110}" y="268" width="220" height="148" rx="10" ${stroke(C.faint, 1.5, C.bg)}/>
${groupIcon(cx, 300)}
${wrapped(cx, 342, name, 210, { size: 17 })}
${arrowLine(cx, 352, cx, 374)}
${miniProfile(cx, 396)}`
	)
	.join('\n')}`
	),

	'sub-profiles': svg(
		640,
		560,
		"Sub-profiles are a setting on each player and each play group. A's are the play group Home and player B, and B's are The Usual Group and player C. Each player's .ahlifepro holds their own profile and their sub-profiles, and whoever views it switches between them.",
		subProfiles()
	),

	'group-sub-profiles': svg(
		640,
		600,
		"The play group The Usual Group has its members A, B, C and D as sub-profiles. Compiled, they are one .ahlifepro. Whoever opens it sees the group's profile first, and can switch to each member's.",
		groupSubProfiles()
	)
};

// ─── Section pages ────────────────────────────────────────────────────────────

/** What one campaign holds, a part for each tab of its editor: each player with their deck's upgrades
 *  and the trauma, death or insanity it ended with. */
function campaignStructure() {
	const rows = [
		['A', 3, false],
		['B', 2, false],
		['F', 1, true]
	];
	return `<rect x="16" y="16" width="608" height="600" rx="14" ${stroke(C.faint, 1.5)}/>
${campaignIcon(36, 38, 22)}
${text(56, 46, 'Campaign', { size: 19 })}
${section(40, 64, 270, 130, 'General')}
${sliders(175, 140)}
${section(326, 64, 274, 130, 'Logs')}
<rect x="436" y="98" width="54" height="76" rx="3" ${stroke()}/>
${GLYPHS.log(463, 137)}
${section(40, 210, 560, 230, 'Players & Decks')}
${rows
	.map(([letter, versions, guest], i) => {
		const y = 270 + i * 62;
		return `${person(110, y, letter, { size: 30, guest })}
<path d="M140 ${y} H200" ${stroke(C.faint, 1.5)}/>
${unit(210, y, versions, C.line, 24)}
<path d="M${218 + unitWidth(versions, 24)} ${y} H440" ${stroke(C.faint, 1.5)}/>
${faIcon('fa-heart', 460, y, 24, C.line)}`;
	})
	.join('\n')}
${section(40, 456, 270, 144, 'Extra')}
${faIcon('fa-list-check', 175, 536, 40, C.line)}
${section(326, 456, 274, 144, 'Achievements')}
${faIcon('fa-trophy', 403, 536, 32, C.line)}${faIcon('fa-trophy', 463, 536, 32, C.line)}${faIcon('fa-trophy', 523, 536, 32, C.faint)}`;
}

const archiveDiagrams = {
	'database-map-archive': map('archive', 'This page is about the Campaign Archive.'),
	'campaign-structure': svg(
		640,
		632,
		'A campaign holds its General settings, its Players & Decks, where each player is paired with their deck, its upgrades and the trauma, death or insanity it ended with, its Logs, its Extra facts and its Achievements.',
		campaignStructure()
	)
};
// ─── Players & Decks ──────────────────────────────────────────────────────────

/** A deck site's page with an upgrade chain: each version linked to the next and the previous one, and
 *  the last one circled, whose link is used. */
function chainPage(x, y) {
	const xs = [34, 92, 158].map((dx) => x + dx);
	const links = xs
		.slice(1)
		.map((cx, i) => {
			const a = xs[i] + 19;
			const b = cx - (i ? 27 : 19);
			return thinArrow(a, y + 66, b, y + 66) + thinArrow(b, y + 78, a, y + 78);
		})
		.join('\n');
	return `${browser(x, y, 200, 150, 'arkham.build')}
${xs.map((cx) => deck(cx, y + 72, 28)).join('')}
${links}
<circle cx="${xs[2]}" cy="${y + 72}" r="25" ${stroke(C.accent, 2.5)}/>
${faIcon('fa-link', x + 94, y + 123, 15, C.accent)}${text(x + 188, y + 129, 'URL / ID', { size: 17, anchor: 'end', fill: C.accent })}`;
}

/** Where a deck lands, with the versions that came along lit and the rest faint. */
const landed = (x, y, kept) => `${section(x, y, 200, 150, 'Campaign')}
${kept.map((on, i) => deck(x + 52 + i * 48, y + 88, 30, on ? C.line : 'rgba(245,245,240,0.18)')).join('')}`;

function importingDecks() {
	return `${chainPage(24, 24)}
${action(232, 99, 408, 99, 'Import Decks')}
${landed(416, 24, [true, true, true])}
${bigFile(74, 208, 100, 150)}
${text(88, 236, '{ }  .json', { size: 15 })}
${deck(124, 296, 34)}
${action(232, 283, 408, 283, 'Import Decks')}
${landed(416, 208, [false, false, true])}`;
}

/** Two campaigns of an epic campaign, in the words of the Players & Decks and Logs tabs: an
 *  investigator killed stays behind, one carried on brings the experience earned so far. */
function epicCarryOver() {
	const campaign = (
		y,
		h,
		n
	) => `<rect x="16" y="${y}" width="608" height="${h}" rx="14" ${stroke(C.faint, 1.5)}/>
${campaignIcon(38, y + 24, 22)}
${text(58, y + 31, `Campaign ${n} of 2`, { size: 19 })}`;
	const row = (y, versions, name, ecm, more = '') => `${unit(44, y, versions, C.line, 26)}
${text(176, y + 7, name, { size: 19 })}
${text(600, y + 7, `ECM: ${ecm} XP`, { size: 18, anchor: 'end' })}${more}`;
	return `${campaign(16, 176, 1)}
${row(90, 2, 'Daisy Walker', 18, faIcon('fa-skull', 334, 90, 22, C.line))}
${row(146, 3, 'Roland Banks', 23)}
${campaign(246, 268, 2)}
<rect x="40" y="298" width="560" height="44" rx="8" ${stroke(C.faint, 1.5)}/>
${scaled(62, 320, 0.8, GLYPHS.log(62, 320))}
${text(84, 326, "Roland Banks's total experience earned: 23.", { size: 17 })}
${thinArrow(552, 162, 552, 296)}
${thinArrow(552, 342, 552, 372)}
${row(392, 3, 'Roland Banks', 31)}
${text(600, 426, 'Continued (Total: 54 XP)', { size: 18, anchor: 'end', fill: HL })}
${row(476, 2, 'Agnes Baker', 12)}`;
}

const playersAndDecksDiagrams = {
	'importing-decks': svg(
		640,
		382,
		'Import Decks with the URL or ID of the last deck in an upgrade chain brings every version of it, as each one knows the next and the previous. A .json file brings the one version in it.',
		importingDecks()
	),
	'epic-carry-over': svg(
		640,
		530,
		'Daisy Walker is killed in the first campaign and ends with 18 XP. Roland Banks earns 23 XP and is carried over. The log of the second campaign starts with his total, and the 31 XP earned there make it 54. Agnes Baker is new in the second campaign and starts from nothing.',
		epicCarryOver()
	)
};

// ─── Decks ────────────────────────────────────────────────────────────────────

/** A detached deck's colour, apart from a campaign's white deck. */
const DETACHED = '#93c5fd';

/** A deck: white with a book on its corner when a campaign holds it, blue when detached; whose it
 *  is under it, a guest's faint, nobody's a dash. */
function ownedDeck(cx, cy, owner, { detached = false, guest = false, size = 30 } = {}) {
	const badge = detached
		? ''
		: `<circle cx="${cx - size * 0.5}" cy="${cy - size * 0.45}" r="11" fill="${C.bg}"/>${campaignIcon(cx - size * 0.5, cy - size * 0.45, 13)}`;
	const label =
		owner === undefined
			? ''
			: centred(cx, cy + size / 2 + 22, owner ?? '—', {
					size: 15,
					fill: guest || !owner ? C.muted : C.line
				});
	return `${deck(cx, cy, size, detached ? DETACHED : C.line)}${badge}${label}`;
}

/** A deck crossed out: gone from the database. */
function deletedDeck(cx, cy, size = 30) {
	const r = size * 0.55;
	return `<g opacity="0.45">${deck(cx, cy, size, DETACHED)}</g>
<path d="M${cx - r} ${cy - r} L${cx + r} ${cy + r} M${cx + r} ${cy - r} L${cx - r} ${cy + r}" ${stroke(C.line, 2.25)}/>`;
}

/** A Decks page in a browser: its name under the bar, its decks in a row. */
function decksPage(x, y, w, h, address, name, decks) {
	const gap = 64;
	const x0 = x + w / 2 - ((decks.length - 1) * gap) / 2;
	return `${browser(x, y, w, h, address)}
${centred(x + w / 2, y + 60, name, { size: 17 })}
${decks.map(([owner, o], i) => ownedDeck(x0 + i * gap, y + 112, owner, o)).join('')}`;
}

/** Every deck in the database lands on one Decks page: a player's, No Player's or the guests'. */
function decksPages() {
	return `${databaseBox(16, 16, 608, 236)}
${section(40, 64, 300, 170, 'Campaign Archive')}
${ownedDeck(110, 150, 'A')}${ownedDeck(190, 150, null)}${ownedDeck(270, 150, 'F', { guest: true })}
${section(356, 64, 244, 170, 'Detached decks')}
${ownedDeck(436, 150, 'A', { detached: true })}${ownedDeck(520, 150, null, { detached: true })}
${[130, 320, 510].map((x) => thinArrow(x, 258, x, 294)).join('')}
${decksPage(40, 300, 180, 172, '/decks/ABC...', "A's Decks", [
	['A', {}],
	['A', { detached: true }]
])}
${decksPage(230, 300, 180, 172, '/decks/no-player', 'No Player', [
	[null, {}],
	[null, { detached: true }]
])}
${decksPage(420, 300, 180, 172, '/decks/guests', 'Guests', [['F', { guest: true }]])}
${action(130, 482, 130, 556, 'Compile')}
${miniProfile(130, 600)}`;
}

/** What each kind of deck counts toward: ● counts, ○ doesn't. */
function deckKinds() {
	const cols = [
		[340, 'Campaign-tied', ownedDeck(340, 70, undefined)],
		[480, 'Detached', ownedDeck(480, 70, undefined, { detached: true })],
		[620, 'Investigator-only', faIcon('fa-user', 620, 70, 30, DETACHED)]
	];
	const rows = [
		['Plays of the investigator', [true, true, true]],
		['Card stats', [true, true, false]],
		['Wins, achievements and trauma', [true, false, false]]
	];
	return `${cols.map(([cx, name, icon]) => `${icon}${centred(cx, 122, name, { size: 15 })}`).join('')}
${rows
	.map(([name, marks], r) => {
		const cy = 186 + r * 58;
		return `<path d="M32 ${cy + 29} H700" ${stroke(C.faint, 1)}/>
${text(32, cy + 6, name, { size: 16 })}
${marks
	.map((on, i) =>
		on
			? `<circle cx="${cols[i][0]}" cy="${cy}" r="9" fill="${C.line}"/>`
			: `<circle cx="${cols[i][0]}" cy="${cy}" r="9" ${stroke(C.faint, 1.5)}/>`
	)
	.join('')}`;
	})
	.join('')}`;
}

/** A detached deck moves between players, goes to No Player when removed, and comes back from it;
 *  Delete takes it out of the database. */
function moveAndRemove() {
	return `${databaseBox(16, 16, 608, 400)}
${section(40, 64, 220, 130, "A's Decks")}
${ownedDeck(110, 138, undefined, { detached: true })}${ownedDeck(190, 138, undefined, { detached: true })}
${section(380, 64, 220, 130, "B's Decks")}
${ownedDeck(490, 138, undefined, { detached: true })}
${section(210, 266, 220, 130, 'No Player')}
${ownedDeck(320, 340, undefined, { detached: true })}
${action(262, 129, 376, 129, 'Move')}
${action(140, 196, 236, 262, 'Remove')}
${action(404, 262, 500, 196, 'Move')}
${action(320, 398, 320, 470, 'Delete')}
${deletedDeck(320, 506)}`;
}

/** Removing a player: their campaign decks stay as a guest's, their detached decks go to No Player
 *  (or are deleted). */
function removePlayerDecks() {
	return `${databaseBox(16, 16, 608, 476)}
${section(170, 64, 300, 150, "B's Decks")}
${ownedDeck(270, 140, 'B')}${ownedDeck(370, 140, 'B', { detached: true })}
${action(320, 220, 320, 300, 'Remove B')}
<path d="M56 308 H584" ${stroke(C.faint, 1.5)}/>
${section(40, 320, 270, 150, 'Guests')}
${ownedDeck(175, 396, 'B', { guest: true })}
${section(330, 320, 270, 150, 'No Player')}
${ownedDeck(465, 396, null, { detached: true })}`;
}

/** One card in a deck version: a solid card, or a faint dashed outline where it went missing. */
function cardSlot(cx, cy, present) {
	return present
		? `<rect x="${cx - 14}" y="${cy - 20}" width="28" height="40" rx="4" fill="${DETACHED}"/>`
		: `<rect x="${cx - 14}" y="${cy - 20}" width="28" height="40" rx="4" ${stroke(C.faint, 1.5)} stroke-dasharray="4 4"/>`;
}

/** A deck's versions left to right, each with the XP earned by then; the card is in the first two and
 *  gone from the third, so it was replaced at the third's XP. */
function cardTiming() {
	const xs = [100, 240, 380, 520];
	const earned = [0, 5, 14, 22];
	const present = [true, true, false, false];
	return `${xs
		.map(
			(
				x,
				i
			) => `<rect x="${x - 50}" y="60" width="100" height="110" rx="10" ${stroke(C.line, 1.5)}/>
${centred(x, 40, `${earned[i]} XP`, { size: 16 })}
${deck(x - 18, 115, 26)}${cardSlot(x + 18, 115, present[i])}`
		)
		.join('')}
${xs
	.slice(0, -1)
	.map((x) => thinArrow(x + 54, 115, x + 86, 115))
	.join('')}
<path d="M380 178 V204" ${stroke(C.line, 1.5)}/>
${centred(380, 230, 'Replaced at 14 XP earned', { size: 16 })}`;
}

const playerCardDiagrams = {
	'card-timing': svg(
		640,
		250,
		"A deck's versions, each with the XP earned by then: 0, 5, 14 and 22. The card is in the first two and missing from the third, so it was replaced at 14 XP earned and counts in the 10–19 XP column.",
		cardTiming()
	)
};

const deckDiagrams = {
	'decks-pages': svg(
		640,
		640,
		"Every deck in the database is on one Decks page. A campaign's deck and a detached deck of player A are on A's Decks, and count toward A's profile. Decks nobody was given are on No Player. A campaign's deck of a guest F is on Guests.",
		decksPages()
	)
};
const detachedDeckDiagrams = {
	'database-map-decks': map('decks', 'This page is about the detached decks.'),
	'deck-kinds': svg(
		720,
		370,
		'What each kind of deck counts toward. A campaign-tied deck counts as a play of its investigator, toward card stats when it has its cards, and toward what its campaign decides, such as wins, achievements and trauma. A detached deck counts as a play and toward card stats. An investigator-only deck counts only as a play.',
		deckKinds()
	)
};
const manageDeckDiagrams = {
	'move-and-remove': svg(
		640,
		540,
		'A detached deck of player A can move to player B. Removed, it goes to No Player, and can move from there to a player again. Delete takes it out of the database.',
		moveAndRemove()
	)
};
const noPlayerDiagrams = {
	'remove-player': svg(
		640,
		508,
		"Removing player B: B's campaign deck stays in its campaign as a guest's and is on Guests. B's detached deck moves to No Player, or is deleted.",
		removePlayerDecks()
	)
};
const profileSectionDiagrams = {
	'database-map-profiles': map('profiles', 'This page is about the profiles.')
};

const viewingDiagrams = {
	'private-and-opened': svg(
		640,
		330,
		'Your own profiles open at /p/private/..., compiled from the database in this browser. An .ahlifepro you open shows at /p/opened/..., read-only, and never joins your database.',
		`${browser(24, 24, 292, 282, 'arkham.life/p/private/...')}
${database(148, 84, 44, 50)}
${action(170, 142, 170, 206, 'Compile')}
${profilePage(170, 246)}
${file(444, 24, 'chart')}
${text(506, 64, '.ahlifepro')}
${action(470, 96, 470, 150, 'Open')}
${browser(324, 156, 292, 150, 'arkham.life/p/opened/...')}
${profilePage(470, 248)}`
	),

	'hosted-profile': svg(
		640,
		500,
		'Upload the .ahlifepro to Google Drive or Dropbox, then create its share link on arkham.life. The share link opens the profile at /p/gd/... or /p/dr/..., which downloads the file again on every visit, so a replaced file shows to everyone.',
		`${device(24, 24, 200, 176, 'Your device')}
${file(98, 74, 'chart')}
${caption(124, 166, '.ahlifepro')}
${action(232, 106, 370, 106, 'Upload')}
${faIcon('fa-cloud', 440, 92, 48, C.line)}
${caption(440, 152, 'Google Drive, Dropbox')}
${action(440, 166, 440, 232, 'Create')}
${linkChip(440, 256, 'Share link')}
${thinArrow(396, 276, 180, 328)}
${thinArrow(484, 276, 476, 328)}
${browser(24, 336, 280, 140, 'arkham.life/p/gd/...')}
${profilePage(164, 422)}
${browser(336, 336, 280, 140, 'arkham.life/p/gd/...')}
${profilePage(476, 422)}`
	)
};

const settingsDiagrams = {
	'database-map-settings': map('settings', 'This page is about Compile Settings.'),
	'settings-for-all': svg(
		640,
		500,
		'One Compile Settings in the database is used for every profile: each player and each play group compiles with it into their own .ahlifepro.',
		`<path d="M320 50 V402" ${stroke(C.accent, 2.25)}/>
${[50, 140, 230]
	.map(
		(y, i) => `${person(100, y, 'ABC'[i])}
${action(128, y, 514, y, 'Compile')}
${miniProfile(545, y, 0.7)}`
	)
	.join('\n')}
${groupIcon(100, 320)}
${centred(100, 362, 'Home', { size: 17 })}
${action(128, 320, 514, 320, 'Compile')}
${miniProfile(545, 320, 0.7)}
${sliders(320, 428)}
${caption(320, 482, 'Compile Settings')}`
	)
};

// ─── Icons alone, each on its own ground ──────────────────────────────────────

const icons = {
	device: svg(220, 150, 'Your device', device(20, 20, 180, 110, 'Your device')),
	database: svg(220, 150, 'Database', databaseBox(20, 20, 180, 110)),
	browser: svg(220, 150, 'A browser on arkham.life', browser(20, 20, 180, 110)),
	cylinder: svg(
		160,
		150,
		'In-browser database',
		`${database(56, 24)}${caption(80, 120, 'Database')}`
	),
	ahlifedb: svg(
		160,
		150,
		'.ahlifedb file',
		`${file(54, 18, 'db')}${caption(80, 116, '.ahlifedb')}`
	),
	ahlifepro: svg(
		160,
		150,
		'.ahlifepro file',
		`${file(54, 18, 'chart')}${caption(80, 116, '.ahlifepro')}`
	),
	ahlifecam: svg(
		160,
		150,
		'.ahlifecam file',
		`${file(54, 18, 'log')}${caption(80, 116, '.ahlifecam')}`
	),
	psd: svg(160, 150, '.psd file', `${file(54, 18, 'layers')}${caption(80, 116, '.psd')}`),
	png: svg(160, 150, '.png file', `${file(54, 18, 'image')}${caption(80, 116, '.png')}`),
	'profile-page': svg(
		180,
		150,
		'Profile page',
		`${profilePage(90, 60)}${caption(90, 126, 'Profile page')}`
	),
	player: svg(
		160,
		150,
		'A starred player',
		`${person(80, 50, 'A', { starred: true })}${caption(80, 132, 'Player')}`
	),
	guest: svg(
		160,
		150,
		'A guest',
		`${person(80, 50, 'F', { guest: true })}${caption(80, 132, 'Guest')}`
	),
	'play-group': svg(
		180,
		150,
		'A play group',
		`${groupIcon(90, 56, 48)}${caption(90, 126, 'Play group')}`
	),
	deck: svg(160, 150, 'A deck', `${deck(80, 56, 52)}${caption(80, 126, 'Deck')}`),
	campaign: svg(
		160,
		150,
		'A campaign',
		`${campaignIcon(80, 56, 48)}${caption(80, 126, 'Campaign')}`
	),
	json: svg(160, 150, '.json file', `${file(54, 18, 'json')}${caption(80, 116, '.json')}`),
	settings: svg(
		200,
		150,
		'Compile Settings',
		`${sliders(100, 58)}${caption(100, 122, 'Compile Settings')}`
	),
	questions: svg(180, 150, 'A few questions', `${steps(90, 58)}${caption(90, 122, 'Questions')}`),
	'action-save': svg(200, 70, 'Save', action(24, 35, 176, 35, 'Save')),
	'action-open': svg(200, 70, 'Open', action(24, 35, 176, 35, 'Open')),
	'action-compile': svg(200, 70, 'Compile', action(24, 35, 176, 35, 'Compile')),
	'action-share': svg(200, 70, 'Share', action(24, 35, 176, 35, 'Share'))
};

const GUIDE = path.join(LIFE, 'src/lib/docs/guide');
const OUT = {
	'getting-started/diagrams': diagrams,
	'getting-started/setup/diagrams': setupDiagrams,
	'getting-started/arkham-build/diagrams': buildDiagrams,
	'getting-started/profile/diagrams': profileDiagrams,
	'getting-started/campaigns/diagrams': campaignDiagrams,
	'concepts/diagrams': conceptsIndexDiagrams,
	'concepts/database/diagrams': conceptDatabaseDiagrams,
	'concepts/file-types/diagrams': conceptFileDiagrams,
	'concepts/players/diagrams': conceptPlayerDiagrams,
	'archive/diagrams': archiveDiagrams,
	'archive/players-and-decks/diagrams': playersAndDecksDiagrams,
	'decks/diagrams': deckDiagrams,
	'decks/detached/diagrams': detachedDeckDiagrams,
	'decks/arkham-build/diagrams': buildDiagrams,
	'decks/managing/diagrams': manageDeckDiagrams,
	'decks/no-player/diagrams': noPlayerDiagrams,
	'profiles/diagrams': profileSectionDiagrams,
	'profiles/player-cards/diagrams': playerCardDiagrams,
	'profiles/viewing/diagrams': viewingDiagrams,
	'compile-settings/diagrams': settingsDiagrams
};
let count = 0;
for (const [dir, set] of Object.entries(OUT)) {
	fs.mkdirSync(path.join(GUIDE, dir), { recursive: true });
	for (const [name, body] of Object.entries(set)) {
		fs.writeFileSync(path.join(GUIDE, dir, `${name}.svg`), body);
		count++;
	}
}
console.log(`${count} diagrams`);
if (args.icons) {
	fs.mkdirSync(args.icons, { recursive: true });
	for (const [name, body] of Object.entries(icons))
		fs.writeFileSync(path.join(args.icons, `${name}.svg`), body);
	console.log(`${Object.keys(icons).length} icons in ${args.icons}`);
}
