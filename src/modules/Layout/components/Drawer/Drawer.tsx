'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Suspense, useEffect, useId, useRef } from 'react';

import { routing } from '@/i18n/routing';
import { ROUTES } from '@/router/routes';
import { useEscapeKey, useFocusTrap, useMediaQuery, useScrollLock } from '@/shared/hooks';
import { CloseIcon } from '@/shared/icons';
import { IconButton } from '@/shared/ui';
import { theme } from '@/styles/theme';

import { categoryHref, NAV_CATEGORIES } from '../../helpers/navItems';
import { useLocaleHref } from '../../helpers/useLocaleHref';

import * as S from './Drawer.styles';

export interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

/** Split out so `useSearchParams` sits behind the Suspense boundary, not above it. */
function LocalePills({
  activeLocale,
  onNavigate,
}: {
  activeLocale: string;
  onNavigate: () => void;
}) {
  const t = useTranslations();
  const { pathname, query } = useLocaleHref();

  return (
    <S.LocalePills>
      {routing.locales.map((locale) => (
        <S.LocalePill
          key={locale}
          href={{ pathname, query }}
          locale={locale}
          hrefLang={locale}
          lang={locale}
          aria-current={locale === activeLocale ? 'true' : undefined}
          onClick={onNavigate}
        >
          {t(`locale.${locale}`)}
        </S.LocalePill>
      ))}
    </S.LocalePills>
  );
}

/**
 * Mobile navigation drawer.
 *
 * `INTERACTION_SPEC.md` has no section for this drawer, so the contract is inherited from §1
 * (cart drawer), which `PROJECT_SPEC.md` §11 requires of every overlay: dialog semantics,
 * focus moved inside on open, focus trapped, Escape and scrim both close, focus returns to the
 * trigger, body scroll locked.
 *
 * Contains nav + locale switching but **no search field** — `DESIGN_IMPLEMENTATION_BRIEF.md`
 * §3 and the prototype agree on that; T-024's mention of search is the outlier.
 */
export function Drawer({ isOpen, onClose }: DrawerProps) {
  const t = useTranslations();
  const activeLocale = useLocale();
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const fallbackRef = useRef<HTMLElement | null>(null);

  // Resolved lazily: the fallback only matters when the trigger has become unrenderable, which
  // happens when the viewport crosses the desktop breakpoint and hides the hamburger.
  useEffect(() => {
    fallbackRef.current = document.getElementById('main-content');
  }, []);

  // Focus return is handled by useFocusTrap, which captured the trigger on activation.
  useFocusTrap(panelRef, isOpen, fallbackRef);
  useScrollLock(isOpen);
  useEscapeKey(isOpen, onClose);

  // Past the breakpoint the drawer's trigger is gone, so leaving it open would strand the user
  // in a dialog with no visible way back.
  const isDesktop = useMediaQuery(`(min-width: ${theme.breakpoints.desktop}px)`);
  useEffect(() => {
    if (isDesktop && isOpen) onClose();
  }, [isDesktop, isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      <S.Scrim onClick={onClose} data-testid="drawer-scrim" />
      <S.Panel
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <S.Head>
          <S.Title id={titleId}>{t('header.menu')}</S.Title>
          <IconButton label={t('header.closeMenu')} onClick={onClose}>
            <CloseIcon size={18} />
          </IconButton>
        </S.Head>

        <nav aria-label={t('nav.label')}>
          <S.NavList>
            {NAV_CATEGORIES.map((category) => (
              <li key={category}>
                <S.NavLink href={categoryHref(category)} onClick={onClose}>
                  {t(`nav.${category}`)}
                </S.NavLink>
              </li>
            ))}
            <li>
              <S.NavLink href={ROUTES.PRODUCTS} onClick={onClose}>
                {t('nav.allProducts')}
              </S.NavLink>
            </li>
          </S.NavList>
        </nav>

        {/* The header switcher is hidden below the desktop breakpoint, so mobile users need
            this one. Note PROJECT_SPEC.md §6.7 asks for the redundant switcher in the *footer*;
            placing it in the drawer instead is a deliberate substitution recorded in the review
            log, not a claim to have satisfied §6.7. Pills rather than a dropdown — a nested
            dropdown inside a dialog is a worse keyboard experience than two direct links. */}
        <S.LocaleSection aria-label={t('common.language')}>
          <S.LocaleLabel>{t('common.switchLanguage')}</S.LocaleLabel>
          {/* Suspense for the same reason as the header switcher: `useSearchParams` would
              otherwise opt the whole route out of static prerendering. */}
          <Suspense fallback={<S.LocalePills />}>
            <LocalePills activeLocale={activeLocale} onNavigate={onClose} />
          </Suspense>
        </S.LocaleSection>
      </S.Panel>
    </>
  );
}
