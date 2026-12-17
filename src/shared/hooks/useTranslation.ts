'use client';
import { useAppStore } from '@/shared/lib/store';
import { dictionaries } from '@/localization';

export function useTranslation() {
  const lang = useAppStore((s) => s.language);
  return { t: dictionaries[lang], lang };
}
