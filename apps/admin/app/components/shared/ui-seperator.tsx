import clsx from 'clsx';

interface Props {
  className?: string;
}

export const uiSeperator = ({ className }: Props) => {
  return <div className={clsx('h-1 w-full bg-gray-500', className)} />;
};
