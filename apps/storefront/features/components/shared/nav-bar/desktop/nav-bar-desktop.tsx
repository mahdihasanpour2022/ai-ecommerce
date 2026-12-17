'use client';

import { UiLink, UiSpan } from '@/components/shared/ui';
import { AppRoutes } from '@/constants/appRoues';
import { Route } from '@/interfaces/route';
import clsx from 'clsx';
import { usePathname } from 'next/navigation';

const routes: Route[] = [
  { en_name: 'home', fa_name: 'صفحه اصلی', href: AppRoutes.home },
  { en_name: 'products', fa_name: 'محصولات', href: AppRoutes.products },
];
export const NavBarDesktop = () => {
  const pathname = usePathname();

  return (
    <div className="bg-foreground/4 route-padding flex h-16 w-full items-center justify-start gap-8">
      {routes.map((route: Route) => (
        <UiLink
          key={route.en_name}
          href={route.href}
          variant="style_3"
          aria-current={pathname === route.href ? 'page' : undefined}
        >
          <UiSpan
            variant="style_1"
            className={clsx(
              'pr-1 text-sm! leading-4 font-medium!',
              pathname === route.href ? 'text-nice-red/90' : 'text-foreground/60',
            )}
          >
            {route.fa_name}
          </UiSpan>
        </UiLink>
      ))}
    </div>
  );
};
