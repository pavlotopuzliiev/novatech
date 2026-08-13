'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Suspense, useId, useRef } from 'react';

import { routing } from '@/i18n/routing';
import { useEscapeKey, useOutsideClick } from '@/shared/hooks';
import { ChevronDownIcon, GlobeIcon } from '@/shared/icons';

import { useLocaleHref } from '../../helpers/useLocaleHref';

import * as S from './LanguageSwitcher.styles';

export interface LanguageSwitcherProps {
  isOpen: boolean;
  onToggle: (open: boolean) => void;
}

/**
 * Header locale dropdown — `INTERACTION_SPEC.md` §9.
 *
 * Options are endonyms ("English" / "Українська") so a speaker can find their own language
 * from any locale, each carrying `lang` so a screen reader pronounces it correctly. Open state
 * is owned by the Header, which enforces mutual exclusion with the account menu.
 */
/** Split out so `useSearchParams` sits behind the Suspense boundary, not above it. */
function LocaleLinks({
  activeLocale,
  onNavigate,
}: {
  activeLocale: string;
  onNavigate: () => void;
}) {
  const t = useTranslations();
  const { pathname, query } = useLocaleHref();

  return (
    <>
      {routing.locales.map((locale) => (
        <li key={locale}>
          <S.MenuLink
            href={{ pathname, query }}
            locale={locale}
            hrefLang={locale}
            lang={locale}
            aria-current={locale === activeLocale ? 'true' : undefined}
            onClick={onNavigate}
          >
            {t(`locale.${locale}`)}
          </S.MenuLink>
        </li>
      ))}
    </>
  );
}

export function LanguageSwitcher({ isOpen, onToggle }: LanguageSwitcherProps) {
  const t = useTranslations();
  const activeLocale = useLocale();
  const menuId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const close = () => onToggle(false);

  useEscapeKey(isOpen, () => {
    close();
    // Escape must leave focus on the trigger, not adrift in the document.
    triggerRef.current?.focus();
  });
  useOutsideClick(containerRef, isOpen, close);

  return (
    <S.Wrapper ref={containerRef}>
      <S.Trigger
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        /*
         * The name states the *current* locale, not just the action: the visible short code is
         * decorative, so without this a screen-reader user could not tell which language is
         * active without opening the menu — information sighted users get at a glance.
         */
        aria-label={t('locale.current', { name: t(`locale.${activeLocale}`) })}
        onClick={() => onToggle(!isOpen)}
      >
        <GlobeIcon size={16} />
        {/*
          From a message file, not `activeLocale.toUpperCase()`: that rendered "UK" on the
          Ukrainian site, which reads as United Kingdom. INTERACTION_SPEC.md §9 specifies "UA".
        */}
        <S.TriggerLabel aria-hidden="true">
          {activeLocale === 'uk' ? t('locale.shortUk') : t('locale.shortEn')}
        </S.TriggerLabel>
        <ChevronDownIcon size={14} />
      </S.Trigger>

      {isOpen && (
        <S.Menu id={menuId} aria-label={t('common.language')}>
          {/*
            The links read `useSearchParams`, which opts its whole route out of static
            prerendering unless it sits behind a Suspense boundary. The boundary is inside the
            menu, so the always-visible trigger stays static and the fallback never causes
            layout shift — the menu only exists while open.
          */}
          <Suspense fallback={null}>
            <LocaleLinks activeLocale={activeLocale} onNavigate={close} />
          </Suspense>
        </S.Menu>
      )}
    </S.Wrapper>
  );
}
