import type { JSX } from 'react';
import { ArrowContainer, ArrowDown } from './animatedArrowDown.styles';

export const AnimatedArrowDown = (): JSX.Element => (
  <ArrowContainer>
    <ArrowDown />
    <ArrowDown />
    <ArrowDown />
  </ArrowContainer>
);
