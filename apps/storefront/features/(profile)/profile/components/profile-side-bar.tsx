'use client';

import { UiButton, UiImage, UiP, UiSpan } from '@/components/shared/ui';
import { AppRoutes } from '@/constants/appRoues';
import { useCustomerAuthStore } from '@/features/customer-auth/auth-provider';
import { Route } from '@/interfaces/route';
import accountInformationicon from '@/public/assets/login/profile-user-icon.webp';
import addressIcon from '@/public/assets/profile/address-icon.webp';
import emptyHeart from '@/public/assets/profile/empty-heart-icon.webp';
import clsx from 'clsx';
import { StaticImageData } from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

interface ProfileRoute extends Route {
  icon_src: StaticImageData;
  alt: string;
}

const profileRoutes: ProfileRoute[] = [
  {
    fa_name: 'اطلاعات حساب کاربری',
    en_name: 'account-information',
    href: AppRoutes.profile,
    icon_src: accountInformationicon,
    alt: 'account-information-icon',
  },
  {
    fa_name: 'آدرس ها',
    en_name: 'addresses',
    href: AppRoutes.profileAddresses,
    icon_src: addressIcon,
    alt: 'address-icon',
  },
  {
    fa_name: 'لیست علاقمندی های من',
    en_name: 'favorites',
    href: AppRoutes.profileFavorites,
    icon_src: emptyHeart,
    alt: 'favorite-heart-icon',
  },
];

export const ProfileSideBar = () => {
  const { push } = useRouter();
  const pathname = usePathname();
  const customer = useCustomerAuthStore((state) => state.customer);
  const mobileDisplay = useCustomerAuthStore((state) => state.mobileDisplay);

  return (
    <aside className="border-foreground/10 h-fit grid-cols-1 rounded-xl border p-4">
      <UiButton
        variant="style_2"
        className="flex w-full items-center justify-between gap-1 pb-3 md:pb-1! h-fit! md:flex-col lg:flex-row"
        onClick={() => push(AppRoutes.profile)}
      >
        <UiSpan variant="style_1" className="font-bold!">
          {customer?.firstName} {customer?.lastName}
        </UiSpan>
        <UiSpan variant="style_7" className="font-bold!">
          {mobileDisplay}
        </UiSpan>
      </UiButton>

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
                pathname === route.href ? 'text-nice-red/80 font-bold!' : 'text-foreground/60!',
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
