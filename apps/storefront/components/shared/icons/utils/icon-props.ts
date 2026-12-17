import { SVGProps } from 'react';
import { classNames } from './class-names';

export function iconProps(
  className?: string,
): Pick<SVGProps<SVGSVGElement>, 'className' | 'viewBox'> {
  return { className: classNames('size-4 shrink-0', className), viewBox: '0 0 24 24' };
}
