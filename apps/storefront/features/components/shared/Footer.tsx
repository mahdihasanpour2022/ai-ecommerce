'use client';

import { Seperator } from '@/components/shared';
import { UiButton, UiImage, UiLink, UiSpan } from '@/components/shared/ui';
import { AppRoutes } from '@/constants/appRoues';
import cashOnDelivery from '@/public/assets/footer/cash-on-delivery.webp';
import daysReturn from '@/public/assets/footer/days-return.webp';
import expressDelivery from '@/public/assets/footer/express-delivery.webp';
import originalProducts from '@/public/assets/footer/original-products.webp';
import siteLogo from '@/public/assets/header/site_logo.webp';
import instagram from '@/public/assets/socials/instagram.webp';
import telegram from '@/public/assets/socials/telegram.webp';
import { useRouter } from 'next/navigation';

// import eNamad from '@/public/assets/e-namad/e-namad-logo.png';
// import rezi from '@/public/assets/e-namad/rezi.webp';

const images = [
  { id: 'cash-on-delivery', src: cashOnDelivery, text: 'درگاه پرداخت' },
  { id: 'days-return', src: daysReturn, text: '7 روز هفته ، 24 ساعته' },
  { id: 'express-delivery', src: expressDelivery, text: 'فعال در اسنپ شاپ' },
  { id: 'original-products', src: originalProducts, text: 'فعال در دیجی کالا' },
];

export const Footer = () => {
  const { push } = useRouter();

  return (
    <section className="w-full">
      <Seperator className="my-0! bg-gray-100!" />
      <div className="route-padding h-fit w-full bg-gray-50 pt-4! pb-20 sm:pt-4!">
        <div className="flex items-center justify-start gap-3">
          <UiButton
            variant="style_2"
            className="h-full w-fit cursor-pointer p-0!"
            onClick={() => push(AppRoutes.home)}
          >
            <UiImage
              alt="siteLogo"
              src={siteLogo}
              width={300}
              height={300}
              className="size-10 min-h-10 min-w-10 shrink-0 rounded-full sm:size-14 sm:min-w-14"
              variant="style_2"
            />
          </UiButton>
          {/* phone */}
          <div className="flex w-full flex-col items-start justify-start gap-0 sm:gap-1 py-2">
            <div className="flex w-full items-center justify-start gap-2">
              <UiSpan variant="style_7">تلفن پشتیبانی :</UiSpan>
              <a
                href="tel:+989014648258"
                className="text-foreground/50! text-2xs w-fit py-0 leading-5 font-bold! sm:text-xs"
              >
                0901-46-48-258
              </a>
            </div>
            <UiLink
              variant="style_3"
              href="mailto:mohsen.hasanpour2027@gmail.com"
              className="focus-visible:outline-brand rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <UiSpan variant="style_2" className="font-bold!">
                mohsen.hasanpour2027@gmail.com
              </UiSpan>
            </UiLink>
          </div>
        </div>
        {/* images  */}
        <div className="xs:grid-cols-3 grid w-full grid-cols-2 flex-wrap items-center justify-center gap-2 pt-4 pb-4 sm:justify-between sm:pt-6 sm:pb-10 md:grid-cols-4">
          {images.map((image) => (
            <div
              className="flex flex-col items-center justify-center gap-1 overflow-hidden border border-gray-300 whitespace-normal"
              key={image.id}
            >
              <UiImage
                alt={image.text}
                src={image.src}
                width={300}
                height={300}
                className="size-10 shrink-0 rounded-full border sm:size-14"
                variant="style_2"
              />
              <UiSpan variant="style_7">{image.text}</UiSpan>
            </div>
          ))}
        </div>
        {/* footer links  */}
        <div className="grid grid-cols-2 items-stretch justify-between gap-4 sm:grid-cols-4 sm:gap-0">
          {/* sell guidlines  */}
          <div className="flex flex-col items-stretch justify-start">
            <UiSpan variant="style_5" className="pb-4">
              راهنمای خرید
            </UiSpan>
            <div className="flex flex-col items-start justify-center gap-2">
              <UiLink variant="style_3" href={AppRoutes.faq}>
                <UiSpan variant="style_7">پرسش های متداول</UiSpan>
              </UiLink>
              <UiLink variant="style_3" href={AppRoutes.returnPolicy}>
                <UiSpan variant="style_7">شرایط بازگشت کالا</UiSpan>
              </UiLink>
              <UiLink variant="style_3" href={AppRoutes.howToBy}>
                <UiSpan variant="style_7">نحوه خرید</UiSpan>
              </UiLink>
            </div>
          </div>
          {/* social links  */}
          <div className="flex h-full flex-col items-start justify-start">
            <UiSpan variant="style_5" className="pb-4">
              همراه ما باشید!
            </UiSpan>
            <ul className="flex items-center justify-between gap-4">
              <li className="">
                <UiImage
                  alt="instagram"
                  src={instagram}
                  width={100}
                  height={100}
                  className="size-8 object-cover md:size-10"
                  variant="style_2"
                />
              </li>
              <li className="">
                <UiImage
                  alt="telegram"
                  src={telegram}
                  width={100}
                  height={100}
                  className="size-7 object-cover md:size-8.5"
                  variant="style_2"
                />
              </li>
            </ul>
          </div>
          {/* e-namad */}
          {/* <div className="justify-censtartter flex flex-col items-stretch">
            <UiSpan variant="style_5" className="pb-4">
              مورد اعتماد شما
            </UiSpan>
            <div className="3xs:flex-row flex flex-col items-center justify-start gap-4">
              <div className="h-16! w-16! rounded-2xl border border-gray-300 md:h-24! md:w-24!">
                <UiImage
                  alt="e_namad"
                  src={eNamad}
                  width={300}
                  height={300}
                  className="h-full w-full shrink-0 object-contain! p-2"
                  variant="style_2"
                />
              </div>
              <div className="h-16! w-16! rounded-2xl border border-gray-300 md:h-24! md:w-24!">
                <UiImage
                  alt="rezi"
                  src={rezi}
                  width={300}
                  height={300}
                  className="h-full w-full shrink-0 object-contain! p-2"
                  variant="style_2"
                />
              </div>
            </div>
          </div> */}
        </div>
      </div>
    </section>
  );
};
