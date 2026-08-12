'use client';

import { useTranslations } from 'next-intl';

import { Button } from '@/shared/ui';

export default function LocaleError({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations('errors.generic');
  const tCommon = useTranslations('common');

  return (
    <main>
      <h1>{t('title')}</h1>
      <p>{t('body')}</p>
      <Button variant="secondary" onClick={reset}>
        {tCommon('retry')}
      </Button>
    </main>
  );
}
