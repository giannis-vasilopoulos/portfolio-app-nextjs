import type { JSX } from 'react';
import { ArrowContainer, ArrowDown } from './animatedArrowDown.styles';

export function AnimatedArrowDown(): JSX.Element {
  return (
    <ArrowContainer>
      <ArrowDown />
      <ArrowDown />
      <ArrowDown />
    </ArrowContainer>
  );
}
