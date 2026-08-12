import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import { ROUTES } from '@/router';

/**
 * Localized 404, rendered when a page inside the locale segment calls `notFound()`.
 *
 * The CTA is a plain link, not a `Button` wrapped in a link: interactive content nested inside
 * an anchor is invalid HTML and produces two tab stops for one control. Visual design for this
 * view lands with the Layout phase.
 */
export default function LocaleNotFound() {
  const t = useTranslations('errors.notFound');

  return (
    <main>
      <h1>{t('title')}</h1>
      <p>{t('body')}</p>
      <Link href={ROUTES.HOME}>{t('cta')}</Link>
    </main>
  );
}
