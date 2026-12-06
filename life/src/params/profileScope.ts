import { isProfileScope } from '../lib/profile/profile-scope.ts';

/** The scope of `/p/[scope=profileScope]/[handle]/…`: `private` or `external`. */
export const match = (param: string): boolean => isProfileScope(param);
