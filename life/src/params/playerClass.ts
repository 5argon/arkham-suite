import { CardClass } from '@5argon/arkham-kohaku';

const classes: readonly string[] = Object.values(CardClass);

/** A card class segment (`guardian`, `neutral`): a `CardClass` value. */
export const match = (param: string): boolean => classes.includes(param);
