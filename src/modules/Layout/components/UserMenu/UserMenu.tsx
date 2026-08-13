'use client';

import { useTranslations } from 'next-intl';
import { useId, useRef } from 'react';

import { ROUTES } from '@/router/routes';
import { useEscapeKey, useOutsideClick } from '@/shared/hooks';
import { UserIcon } from '@/shared/icons';
import { IconButton } from '@/shared/ui';

import * as S from './UserMenu.styles';

export interface UserMenuProps {
  isOpen: boolean;
  onToggle: (open: boolean) => void;
}

/**
 * Account dropdown — `INTERACTION_SPEC.md` §10.
 *
 * Only the **unauthenticated** variant exists in this phase: §10's edge case specifies "Sign
 * in" / "Create account" for signed-out visitors, and `authSlice` does not arrive until Phase
 * 12, so there is no session to read. The signed-in variant (name, email, Orders, Sign out)
 * lands with auth.
 *
 * Deliberately no Wishlist item, though `DESIGN_IMPLEMENTATION_BRIEF.md` §3 and
 * `INTERACTION_SPEC.md` §10 both list one — `RELEASE_ROADMAP.md` §6.5 is the scope authority
 * and removes wishlist from the V1 DOM entirely.
 */
export function UserMenu({ isOpen, onToggle }: UserMenuProps) {
  const t = useTranslations();
  const menuId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const close = () => onToggle(false);

  useEscapeKey(isOpen, () => {
    close();
    triggerRef.current?.focus();
  });
  useOutsideClick(containerRef, isOpen, close);

  return (
    <S.Wrapper ref={containerRef}>
      <IconButton
        ref={triggerRef}
        label={t('header.account')}
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={() => onToggle(!isOpen)}
      >
        <UserIcon size={18} />
      </IconButton>

      {isOpen && (
        <S.Menu id={menuId} aria-label={t('header.account')}>
          <li>
            <S.MenuLink href={ROUTES.LOGIN} onClick={close}>
              {t('common.signIn')}
            </S.MenuLink>
          </li>
          <li>
            <S.MenuLink href={ROUTES.REGISTER} onClick={close}>
              {t('common.createAccount')}
            </S.MenuLink>
          </li>
        </S.Menu>
      )}
    </S.Wrapper>
  );
}
