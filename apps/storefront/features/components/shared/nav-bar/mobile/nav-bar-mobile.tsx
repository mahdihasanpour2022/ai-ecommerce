import { UiImage, UiLink } from '@/components/shared/ui';
import { AppRoutes } from '@/constants/appRoues';
import { MobileCartButton } from '@/features/components/shared/nav-bar/mobile/mobile-cart-button';
import categories from '@/public/assets/header/mobile/categories-icon.webp';
import products from '@/public/assets/header/mobile/products-icon.webp';
import user from '@/public/assets/header/mobile/user-icon.webp';
import type { StaticImageData } from 'next/image';

interface MobileNavLinkProps {
  readonly href: string;
  readonly label: string;
  readonly icon: StaticImageData;
}

function MobileNavLink({ href, label, icon }: MobileNavLinkProps) {
  return (
    <UiLink
      href={href}
      prefetch={false}
      variant="style_3"
      className="relative size-6 h-fit w-fit cursor-pointer p-0 sm:size-10"
      aria-label={label}
    >
      <UiImage
        alt={label}
        src={icon}
        width={28}
        height={28}
        className="h-7 w-7"
        variant="style_2"
      />
    </UiLink>
  );
}

export function NavBarMobile() {
  return (
    <header className="fixed! bottom-0 left-0 z-40 h-auto w-full px-6 pb-6 sm:hidden!">
      <nav
        aria-label="ناوبری موبایل فروشگاه"
        className="border-border/50 flex h-12 w-full items-center justify-between gap-1 rounded-full border bg-white px-12 py-2 shadow-sm"
      >
        <MobileNavLink href={AppRoutes.products} label="محصولات" icon={products} />
        <MobileNavLink href={AppRoutes.categories} label="دسته‌بندی‌ها" icon={categories} />
        <MobileCartButton />
        <MobileNavLink href={AppRoutes.profile} label="حساب کاربری" icon={user} />
      </nav>
    </header>
  );
}
