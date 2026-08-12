import { setRequestLocale } from 'next-intl/server';

import { LocaleProbe } from '@/views/LocaleProbe';

// Temporary Phase 5 surface proving locale routing, translation loading, and locale switching.
// Replaced by the composed Home view in Phase 8 (T-055); the designed LanguageSwitcher lands
// with the Header in the Layout phase.
export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <LocaleProbe />;
}
