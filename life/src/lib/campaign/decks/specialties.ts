/** What is particular to each investigator's decks: the cards their ability or deckbuilding makes
 *  worth a look. Daisy's Tomes, Diana's cancels, Lily's starting Discipline, the five off-class
 *  cards of a Dunwich investigator. */
import { CardType, type Card, type CardCode } from '@5argon/arkham-kohaku';
import { cardClasses } from './card-identity';
import { cardTags, type CardTag } from './card-roles';

export interface Specialty {
	/** Names the title; unique per investigator together with `cls`. */
	id: string;
	/** The card class of a `class` specialty. */
	cls?: string;
	match: (card: Card) => boolean;
	/** Count only the first version that has a matching card: the choice made at deck creation. */
	first?: boolean;
	/** Matches the investigator's own cards, which are not deckbuilding cards. */
	signature?: boolean;
}

type Match = Specialty['match'];
const theme =
	(tag: CardTag): Match =>
	(c) =>
		cardTags(c.code).has(tag);
const trait =
	(...names: string[]): Match =>
	(c) =>
		(c.traits ?? []).some((t) => names.includes(t.toLowerCase()));
const type =
	(t: CardType): Match =>
	(c) =>
		c.cardType === t;
const both =
	(a: Match, b: Match): Match =>
	(c) =>
		a(c) && b(c);

const of = (id: string, match: Match): Specialty => ({ id, match });
/** The cards of the investigator's second class. */
const secondClass = (cls: string): Specialty => ({
	id: 'class',
	cls,
	match: (c) => cardClasses(c).includes(cls)
});

const TOMES = of('tome', trait('tome'));
const TOKENS = of('tokens', theme('tokens'));
const OVERSUCCEED = of('oversucceed', theme('oversucceed'));
const BIG_MONEY = of('bigMoney', theme('bigMoney'));
const SKILLS = of('skills', type(CardType.Skill));
const EVENTS = of('events', type(CardType.Event));
const ALLIES = of('allies', trait('ally'));
const EVADE = of('evade', theme('evade'));
const MOVE = of('move', theme('move'));
const TOOLS = of('tool', trait('tool'));
const DISCIPLINE: Match = (c) => c.name === 'Discipline';

/** By canonical investigator code. */
const BY_INVESTIGATOR: Record<CardCode, Specialty[]> = {
	'01001': [secondClass('seeker')], // Roland Banks
	'01002': [TOMES, secondClass('mystic')], // Daisy Walker
	'01003': [secondClass('guardian')], // "Skids" O'Toole
	'01004': [secondClass('survivor')], // Agnes Baker
	'01005': [TOKENS, secondClass('rogue')], // Wendy Adams
	'02002': [OVERSUCCEED], // Rex Murphy
	'02003': [BIG_MONEY], // Jenny Barnes
	'02004': [TOKENS], // Jim Culver
	'03001': [of('tactic', trait('tactic'))], // Mark Harrigan
	'03002': [SKILLS], // Minh Thi Phan
	'03003': [EVENTS], // Sefina Rousseau
	'03004': [of('charges', theme('charges'))], // Akachi Onyele
	'03005': [of('recursion', theme('recursion')), secondClass('guardian')], // William Yorick
	'04001': [ALLIES, secondClass('rogue')], // Leo Anderson
	'04002': [of('relic', trait('relic')), MOVE], // Ursula Downs
	'04003': [of('illicit', trait('illicit')), EVADE], // Finn Edwards
	'04004': [of('blessed', trait('blessed'))], // Father Mateo
	'04005': [of('spirit', trait('spirit'))], // Calvin Wright
	'05001': [of('healHorror', theme('healHorror'))], // Carolyn Fern
	'05002': [of('insight', both(trait('insight'), type(CardType.Event)))], // Joe Diamond
	'05003': [BIG_MONEY, of('economy', theme('economy'))], // Preston Fairmont
	'05004': [of('cancel', theme('cancel'))], // Diana Stanley
	'05005': [of('trick', trait('trick')), EVADE], // Rita Young
	'05006': [of('spell', trait('spell')), of('doom', theme('doom'))], // Marie Lambeau
	'06001': [
		of('soak', (c) => c.cardType === CardType.Asset && ((c.health ?? 0) > 0 || (c.sanity ?? 0) > 0))
	], // Tommy Muldoon
	'06002': [of('search', theme('search'))], // Mandy Thompson
	'06003': [of('firearm', trait('firearm'))], // Tony Morgan
	'06004': [EVENTS], // Luke Robinson
	'06005': [SKILLS], // Patrice Hathaway
	'07001': [of('bless', theme('bless'))], // Sister Mary
	'07002': [of('practiced', trait('practiced')), SKILLS], // Amanda Sharpe
	'07003': [EVADE], // Trish Scarborough
	'07004': [of('assets', type(CardType.Asset))], // Dexter Drake
	'07005': [of('innate', trait('innate')), SKILLS], // Silas Marsh
	'08004': [of('topdeck', theme('topdeck'))], // Norman Withers
	'08007': [MOVE], // Monterey Jack
	'08010': [
		// Lily Chen
		{ id: 'firstDiscipline', match: DISCIPLINE, first: true, signature: true },
		{ id: 'discipline', match: DISCIPLINE, signature: true }
	],
	'08016': [of('item', both(trait('item'), type(CardType.Asset)))], // Bob Jenkins
	'09001': [of('support', theme('support'))], // Carson Sinclair
	'09004': [of('healDamage', theme('healDamage'))], // Vincent Lee
	'09008': [TOOLS, EVADE], // Kymani Jones
	'09011': [of('charm', trait('charm')), of('doom', theme('doom'))], // Amina Zidane
	'09015': [secondClass('seeker')], // Darrell Simmons
	'09018': [ALLIES], // Charlie Kane
	'10001': [TOOLS], // Wilson Richards
	'10004': [of('science', trait('science')), TOOLS], // Kate Winthrop
	'10009': [of('parley', theme('parley'))], // Alessandra Zorzi
	'10012': [of('bless', theme('bless')), of('curse', theme('curse'))], // Kōhaku Narukami
	'11001': [EVENTS], // Marion Tavares
	'11004': [EVADE, OVERSUCCEED], // Lucius Galloway
	'11007': [
		// Agatha Crane
		of('agathaEvents', both(trait('spell', 'insight'), type(CardType.Event))),
		TOKENS
	],
	'11011': [of('firearm', trait('firearm'))], // Michael McGlen
	'11014': [of('control', theme('control'))], // Gloria Goldberg
	'12013': [SKILLS], // Isabelle Barnes
	'60101': [EVENTS], // Nathaniel Cho
	'60201': [of('draw', theme('draw'))], // Harvey Walters
	'60301': [SKILLS], // Winifred Habbamock
	'60351': [OVERSUCCEED], // André Patel
	'60401': [TOKENS], // Jacqueline Fine
	'60501': [of('failure', theme('failure'))], // Stella Clark
	'60551': [EVENTS, of('trick', trait('trick', 'trap'))] // Miguel de la Cruz
};

/** The specialties written for an investigator (canonical code); `splash` is added by the deck scan
 *  for anyone whose deckbuilding has a limited slice. */
export function specialtiesOf(investigator: CardCode): Specialty[] {
	return BY_INVESTIGATOR[investigator] ?? [];
}

/** The key a specialty's tally is stored under. */
export const specialtyKey = (s: Pick<Specialty, 'id' | 'cls'>): string =>
	s.cls ? `${s.id}:${s.cls}` : s.id;

/** Every investigator code with written specialties. */
export const SPECIALTY_INVESTIGATORS: CardCode[] = Object.keys(BY_INVESTIGATOR);
