'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { ROUTES } from '@/router/routes';
import { CartIcon, MenuIcon, SearchIcon } from '@/shared/icons';
import { IconButton } from '@/shared/ui';

import { categoryHref, NAV_CATEGORIES } from '../../helpers/navItems';
import { Drawer } from '../Drawer';
import { LanguageSwitcher } from '../LanguageSwitcher';
import { UserMenu } from '../UserMenu';

import * as S from './Header.styles';

/** Only one header dropdown may be open at a time (`INTERACTION_SPEC.md` §9, §10). */
type OpenMenu = 'none' | 'language' | 'account';

export interface HeaderProps {
  isDrawerOpen: boolean;
  onOpenDrawer: () => void;
  onCloseDrawer: () => void;
}

export function Header({ isDrawerOpen, onOpenDrawer, onCloseDrawer }: HeaderProps) {
  const t = useTranslations();
  const [openMenu, setOpenMenu] = useState<OpenMenu>('none');

  const toggleMenu = (menu: Exclude<OpenMenu, 'none'>) => (open: boolean) =>
    setOpenMenu(open ? menu : 'none');

  return (
    <>
      <S.Bar>
        <S.Inner>
          <S.Brand href={ROUTES.HOME} aria-label={t('header.home')}>
            <S.Mark aria-hidden="true">N</S.Mark>
            <S.Wordmark>NovaTech</S.Wordmark>
          </S.Brand>

          {/*
            Desktop nav is display:none below 1024px rather than conditionally rendered — a
            JS-driven branch would need the viewport at first paint, which is exactly the
            hydration mismatch the phase plan warns about.
          */}
          <S.DesktopNav aria-label={t('nav.label')}>
            <S.NavList>
              {NAV_CATEGORIES.map((category) => (
                <li key={category}>
                  <S.NavLink href={categoryHref(category)}>{t(`nav.${category}`)}</S.NavLink>
                </li>
              ))}
            </S.NavList>
          </S.DesktopNav>

          <S.Actions>
            {/*
              The input renders and is labelled, but submitting is Phase 15 (T-121) and the
              typeahead is T-122. Wrapped in a form so Enter has native semantics the moment
              a handler is attached.
            */}
            <S.SearchField>
              <S.SearchIconSlot aria-hidden="true">
                <SearchIcon size={16} />
              </S.SearchIconSlot>
              <S.SearchInput
                type="search"
                name="q"
                placeholder={t('header.searchPlaceholder')}
                aria-label={t('header.search')}
              />
            </S.SearchField>

            <S.DesktopOnly>
              <LanguageSwitcher
                isOpen={openMenu === 'language'}
                onToggle={toggleMenu('language')}
              />
            </S.DesktopOnly>

            <S.DesktopOnly>
              <UserMenu isOpen={openMenu === 'account'} onToggle={toggleMenu('account')} />
            </S.DesktopOnly>

            {/*
              Cart count arrives with cartSlice in Phase 11; until then the button carries no
              badge, so its accessible name is just "Cart" rather than a count that would be
              a lie.
            */}
            <S.CartLink href={ROUTES.CART} aria-label={t('header.cart')}>
              <CartIcon size={18} />
            </S.CartLink>

            <S.MobileOnly>
              <IconButton
                label={t('header.openMenu')}
                aria-expanded={isDrawerOpen}
                onClick={onOpenDrawer}
              >
                <MenuIcon size={18} />
              </IconButton>
            </S.MobileOnly>
          </S.Actions>
        </S.Inner>
      </S.Bar>

      <Drawer isOpen={isDrawerOpen} onClose={onCloseDrawer} />
    </>
  );
}
