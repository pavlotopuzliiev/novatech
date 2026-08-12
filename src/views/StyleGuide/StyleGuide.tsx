'use client';

import { useState } from 'react';
import styled from 'styled-components';

import { Badge, Button, Card, Input, Skeleton } from '@/shared/ui';

/**
 * Temporary Phase 3 surface proving the styling foundation renders server-side and every
 * primitive is keyboard operable. Replaced by the composed Home view in Phase 8 (T-055).
 *
 * Strings are hardcoded English on purpose — next-intl does not land until Phase 5, and this
 * page is removed before then. No V1 screen inherits this text.
 */
const Page = styled.main`
  max-width: ${({ theme }) => theme.sizes.containerMax}px;
  margin: 0 auto;
  padding: ${({ theme }) => theme.space(8, 4, 16)};

  ${({ theme }) => theme.mq.up('tablet')} {
    padding: ${({ theme }) => theme.space(12, 7, 20)};
  }
`;

const Eyebrow = styled.p`
  font-size: ${({ theme }) => theme.typography.fontSize.sm}px;
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  letter-spacing: ${({ theme }) => theme.typography.letterSpacing.eyebrow};
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.gold[400]};
`;

const Title = styled.h1`
  margin-top: ${({ theme }) => theme.space(3)};
  font-size: ${({ theme }) => theme.typography.display.h1};
  font-weight: ${({ theme }) => theme.typography.fontWeight.extrabold};
  letter-spacing: ${({ theme }) => theme.typography.letterSpacing.tight};
`;

const Lede = styled.p`
  margin-top: ${({ theme }) => theme.space(4)};
  max-width: 60ch;
  color: ${({ theme }) => theme.colors.text.muted};
  line-height: ${({ theme }) => theme.typography.lineHeight.relaxed};
`;

const Section = styled.section`
  margin-top: ${({ theme }) => theme.space(12)};
`;

const SectionTitle = styled.h2`
  font-size: ${({ theme }) => theme.typography.fontSize['2xl']}px;
  margin-bottom: ${({ theme }) => theme.space(5)};
`;

/** Wraps controls with consistent gaps so no call site needs an inline margin. */
const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.space(3)};

  & + & {
    margin-top: ${({ theme }) => theme.space(4)};
  }
`;

const Grid = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space(4)};
  grid-template-columns: 1fr;

  ${({ theme }) => theme.mq.up('tablet')} {
    grid-template-columns: repeat(2, 1fr);
  }
`;

const CardTitle = styled.h3`
  font-size: ${({ theme }) => theme.typography.fontSize.xl}px;
  margin-bottom: ${({ theme }) => theme.space(2)};
`;

const Muted = styled.p`
  color: ${({ theme }) => theme.colors.text.muted};
  font-size: ${({ theme }) => theme.typography.fontSize.md}px;

  & + ${Row} {
    margin-top: ${({ theme }) => theme.space(4)};
  }
`;

const FormBox = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space(5)};
  max-width: ${({ theme }) => theme.sizes.formMax}px;
`;

/** Vertical rhythm for stacked skeleton lines, replacing spacer divs. */
const SkeletonStack = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space(3)};
`;

export function StyleGuide() {
  const [email, setEmail] = useState('');
  const invalid = email.length > 0 && !email.includes('@');

  return (
    <Page>
      <Eyebrow>Phase 3</Eyebrow>
      <Title>Design system foundation</Title>
      <Lede>
        Theme tokens, global styles, and server-rendered styled-components. Every value on this page
        comes from the theme — this surface exists to prove the foundation works and is replaced by
        the real storefront in Phase 8.
      </Lede>

      <Section>
        <SectionTitle>Buttons</SectionTitle>
        <Row>
          <Button variant="primary">Add to cart</Button>
          <Button variant="secondary">Learn more</Button>
          <Button variant="ghost">Cancel</Button>
          <Button variant="primary" loading>
            Saving
          </Button>
          <Button variant="primary" disabled>
            Unavailable
          </Button>
        </Row>
        <Row>
          <Button variant="primary" size="sm">
            Small
          </Button>
          <Button variant="primary" size="md">
            Medium
          </Button>
          <Button variant="primary" size="lg">
            Large
          </Button>
        </Row>
      </Section>

      <Section>
        <SectionTitle>The one gold moment</SectionTitle>
        <Muted>
          The gold foil fill is spent once per view. On a real screen this is the checkout CTA and
          nothing else.
        </Muted>
        <Row>
          <Button variant="gold" size="lg">
            Proceed to checkout
          </Button>
        </Row>
      </Section>

      <Section>
        <SectionTitle>Badges</SectionTitle>
        <Row>
          <Badge variant="new">New</Badge>
          <Badge variant="sale">Sale</Badge>
          <Badge variant="in-stock">In stock</Badge>
          <Badge variant="sold-out">Sold out</Badge>
        </Row>
      </Section>

      <Section>
        <SectionTitle>Cards</SectionTitle>
        <Grid>
          <Card interactive>
            <CardTitle>Interactive</CardTitle>
            <Muted>Lifts on hover. The lift is dropped under reduced motion.</Muted>
          </Card>
          <Card>
            <CardTitle>Static</CardTitle>
            <Muted>A plain surface with a hairline border.</Muted>
          </Card>
        </Grid>
      </Section>

      <Section>
        <SectionTitle>Form field</SectionTitle>
        <FormBox>
          <Input
            label="Email address"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            help="We only use this for order updates."
            error={invalid ? 'Enter a valid email address.' : undefined}
          />
        </FormBox>
      </Section>

      <Section>
        <SectionTitle>Loading state</SectionTitle>
        <Card>
          <SkeletonStack>
            <Skeleton height="20px" width="45%" />
            <Skeleton height="14px" />
            <Skeleton height="14px" width="70%" />
          </SkeletonStack>
        </Card>
      </Section>
    </Page>
  );
}
