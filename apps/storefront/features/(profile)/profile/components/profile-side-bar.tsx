'use client';

import { UiImage, UiP, UiSpan } from '@/components/shared/ui';
import { AppRoutes } from '@/constants/appRoues';
import { useCustomerAuthStore } from '@/features/customer-auth/auth-provider';
import { Route } from '@/interfaces/route';
import addressIcon from '@/public/assets/profile/address-icon.webp';
import clsx from 'clsx';
import { StaticImageData } from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface ProfileRoute extends Route {
  icon_src: StaticImageData;
  alt: string;
}

const profileRoutes: ProfileRoute[] = [
  {
    fa_name: 'آدرس ها',
    en_name: 'addresses',
    href: AppRoutes.profileAddresses,
    icon_src: addressIcon,
    alt: 'address-icon',
  },
];

export const ProfileSideBar = () => {
  const pathname = usePathname();
  const customer = useCustomerAuthStore((state) => state.customer);
  const mobileDisplay = useCustomerAuthStore((state) => state.mobileDisplay);

  return (
    <aside className="border-foreground/10 grid-cols-1 rounded-xl border p-4">
      <div className="flex w-full items-center justify-between gap-1 pb-3">
        <UiSpan variant="style_1" className="font-bold!">
          {customer?.firstName} {customer?.lastName}
        </UiSpan>
        <UiSpan variant="style_7" className="font-bold!">
          {mobileDisplay}
        </UiSpan>
      </div>

      <div className="flex flex-col items-start justify-center gap-1 py-4">
        {profileRoutes.map((route) => (
          <Link
            key={route.en_name}
            href={route.href}
            aria-current={pathname === route.href ? 'page' : undefined}
            className="border-foreground/10 flex w-full items-center justify-start gap-2 border-t pt-3"
          >
            <UiImage
              src={route.icon_src}
              alt={route.alt}
              className="h-6! w-6!"
              width={350}
              height={350}
              variant="style_1"
            />
            <UiP
              variant="style_1"
              className={clsx(
                'w-full! text-sm! leading-4 font-medium',
                pathname === route.href ? 'text-foreground/70! font-bold!' : 'text-foreground/60!',
              )}
            >
              {route.fa_name}
            </UiP>
          </Link>
        ))}
      </div>
    </aside>
  );
};
