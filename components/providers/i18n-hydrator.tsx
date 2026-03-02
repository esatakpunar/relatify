'use client';

import { useEffect } from 'react';
import { useI18n } from '@/lib/i18n/store';

export function I18nHydrator() {
  useEffect(() => {
    void useI18n.persist.rehydrate();
  }, []);

  return null;
}
