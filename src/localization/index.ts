import { uz, type TranslationKeys } from './uz';
import { en } from './en';
import { ru } from './ru';
import type { Language } from '@/shared/lib/store';

export const dictionaries: Record<Language, TranslationKeys> = { uz, en, ru };
export type { TranslationKeys };
