'use client';

import styled from 'styled-components';

export type ContainerWidth = 'default' | 'narrow' | 'wide';

/**
 * Centred content column with the design's gutters.
 *
 * Three widths, all from `DESIGN_IMPLEMENTATION_BRIEF.md` §4: `default` for the site,
 * `narrow` for cart and account, `wide` for the listing page with its sidebar.
 */
export const Container = styled.div<{ $width?: ContainerWidth }>`
  width: 100%;
  margin-inline: auto;
  padding-inline: ${({ theme }) => theme.gutter.mobile};
  max-width: ${({ theme, $width = 'default' }) => {
    const widths = {
      default: theme.sizes.containerMax,
      narrow: theme.sizes.containerNarrow,
      wide: theme.sizes.containerWide,
    } as const;
    return `${widths[$width]}px`;
  }};

  ${({ theme }) => theme.mq.up('desktop')} {
    padding-inline: ${({ theme }) => theme.gutter.desktop};
  }
`;
