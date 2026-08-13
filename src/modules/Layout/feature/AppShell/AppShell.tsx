'use client';

import { useTranslations } from 'next-intl';

import { Footer } from '../../components/Footer';
import { Header } from '../../components/Header';
import { useDrawer } from '../../hooks/useDrawer';

import * as S from './AppShell.styles';

export interface AppShellProps {
  children: React.ReactNode;
}

/** The `id` the skip link targets. Exported so views can reference it if they need to. */
export const MAIN_CONTENT_ID = 'main-content';

/**
 * Global shell: skip link, header, main landmark, footer.
 *
 * Owns the drawer's open state rather than the Header, so the Header stays a presentational
 * composition and the state has one home when T-042 moves it into `ui.mobileMenuOpen`.
 */
export function AppShell({ children }: AppShellProps) {
  const t = useTranslations();
  const drawer = useDrawer();

  return (
    <>
      {/*
        First focusable element on the page, per PROJECT_SPEC.md §11. Visually hidden until
        focused, then pinned to the top-left so a keyboard user can see where they are.
      */}
      <S.SkipLink href={`#${MAIN_CONTENT_ID}`}>{t('common.skipToContent')}</S.SkipLink>

      <Header
        isDrawerOpen={drawer.isOpen}
        onOpenDrawer={drawer.open}
        onCloseDrawer={drawer.close}
      />

      {/* tabIndex allows the skip link to move focus here, not merely scroll to it. */}
      <S.Main id={MAIN_CONTENT_ID} tabIndex={-1}>
        {children}
      </S.Main>

      <Footer />
    </>
  );
}
