import 'styled-components';

import type { AppTheme } from '@/styles/theme';

/**
 * Makes the NovaTech theme the type of `props.theme` everywhere, so token access
 * autocompletes inside styled callbacks and inventing a token fails typecheck.
 */
declare module 'styled-components' {
  // reason: interface-extends is the augmentation shape styled-components requires; an alias
  // would not merge into the existing DefaultTheme declaration.
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface DefaultTheme extends AppTheme {}
}
