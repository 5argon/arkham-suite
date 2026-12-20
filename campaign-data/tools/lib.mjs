// Shared helpers for the campaign-data tools: the data folder, JSON reading and the campaign code list.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = path.resolve(here, '../data');

export const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
export const exists = (p) => fs.existsSync(p);

/** Every official campaign code with data files. */
export const ALL_CODES = [
  'notz', 'dwl', 'ptc', 'tfa', 'tcu', 'tdea', 'tdeb', 'tic', 'eoe', 'tskc', 'fhv', 'tdc',
  'rtnotz', 'rtdwl', 'rtptc', 'rttfa', 'rttcu', 'boa', 'cob', 'fof', 'gob', 'side',
];

/** The campaign codes named on the command line: `<code>…`, or every code for `--all` / nothing. */
export function codesFromArgs(args, { allByDefault = true } = {}) {
  const codes = args.filter((a) => !a.startsWith('--'));
  if (args.includes('--all') || (!codes.length && allByDefault)) return ALL_CODES;
  return codes;
}
