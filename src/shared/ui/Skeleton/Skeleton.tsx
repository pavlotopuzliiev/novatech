'use client';

import styled from 'styled-components';

import type { AppTheme } from '@/styles/theme';

/**
 * Loading placeholder. The gradient width matches the shimmer keyframe's -360px → 360px
 * sweep (docs/claude/design/DESIGN_TOKENS.md §8.3).
 *
 * `aria-hidden` is applied by the component below: a skeleton conveys nothing to a screen
 * reader, and the surrounding region is responsible for announcing the loading state.
 */
const StyledSkeleton = styled.div<{
  $width?: string;
  $height?: string;
  $radius?: SkeletonRadius;
}>`
  width: ${({ $width = '100%' }) => $width};
  height: ${({ $height = '1em' }) => $height};
  border-radius: ${({ theme, $radius = 'sm' }) => theme.radii[$radius]}px;
  background-image: linear-gradient(
    90deg,
    ${({ theme }) => theme.colors.raised} 0%,
    ${({ theme }) => theme.colors.raisedAlt} 50%,
    ${({ theme }) => theme.colors.raised} 100%
  );
  background-size: ${({ theme }) => theme.sizes.skeletonSweep}px 100%;
  animation: ${({ theme }) => theme.motion.keyframes.shimmer}
    ${({ theme }) => theme.motion.duration.skeleton} linear infinite;

  /*
   * The shimmer stops, but the block stays visible so the layout still reads as "loading"
   * (DESIGN_TOKENS.md §8.4: keep the state, drop the animation).
   */
  @media (prefers-reduced-motion: reduce) {
    animation: none;
    background-image: none;
    background-color: ${({ theme }) => theme.colors.raised};
  }
`;

/** Restricted to the radii scale so call sites cannot smuggle in a raw pixel value. */
export type SkeletonRadius = keyof AppTheme['radii'];

export interface SkeletonProps {
  width?: string;
  height?: string;
  radius?: SkeletonRadius;
  className?: string;
}

export function Skeleton({ width, height, radius, className }: SkeletonProps) {
  return (
    <StyledSkeleton
      aria-hidden="true"
      className={className}
      $width={width}
      $height={height}
      $radius={radius}
    />
  );
}
