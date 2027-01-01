import { createCn } from 'cn/engine';
import tables from './cn-tables';

// Tables come from `pnpm cn:tables`, which reads our text sizes from the stylesheet: plain `cn` takes them for text colours.
export const cn = createCn(tables);
