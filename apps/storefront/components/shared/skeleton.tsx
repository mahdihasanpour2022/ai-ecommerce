'use client';
import clsx from 'clsx';

export const Skeleton = ({ className }: { className?: string }) => {
  return <div className={clsx('bg-nice-dark-gray/25 w-full animate-pulse rounded-xl', className)} />;
};
