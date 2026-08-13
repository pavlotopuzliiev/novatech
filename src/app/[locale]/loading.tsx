import { useTranslations } from 'next-intl';

export default function LocaleLoading() {
  const t = useTranslations('common');

  // role="status" announces the wait without stealing focus.
  return (
    <div>
      <p role="status">{t('loading')}</p>
    </div>
  );
}
