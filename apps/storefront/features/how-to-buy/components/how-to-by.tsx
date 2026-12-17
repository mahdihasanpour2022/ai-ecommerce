'use client';

import { UiP } from '@/components/shared/ui';
import { UiLi, UiUl } from '@/components/shared/ui/ui-ul';

interface Step {
  fa_txt: string;
  id: string;
}

const howToBySteps: Step[] = [
  { fa_txt: 'کالای مورد نظرتان را انتخاب کنید', id: 'how-to-by-step-1' },
  { fa_txt: 'در صورت فعال بودن روی دکمه افزودن به سبد خرید کلیک کنید', id: 'how-to-by-step-2' },
  { fa_txt: 'محصول به سبد خریدتان اضافه شده است', id: 'how-to-by-step-3' },
  { fa_txt: 'روی ایکان سبد خرید کلیک کنید و به سبد خرید بروید', id: 'how-to-by-step-4' },
  {
    fa_txt: 'در مرحله اول سبد خرید محصولات خریداری شده و قیمت نهایی را میتوانید مشاهده کنید',
    id: 'how-to-by-step-5',
  },
  {
    fa_txt: 'روی دکمه ثبت سفارش کلیک کنید و در صفحه بعد آدرس و زمان تحویل سفارش خود را انتخاب کنید',
    id: 'how-to-by-step-6',
  },
  { fa_txt: 'روی تایید کلیک کرده و به صفحه باز نگری بروید', id: 'how-to-by-step-7' },
  {
    fa_txt:
      'پیش از تایید تمام موارد سفارش خود اعم از محصولات و قیمت و ادرس و زمان تحویل را باز نگری کرده و در صورت تااید روی دکمه پرداخت کلیک کنید تا به درگاه بروید',
    id: 'how-to-by-step-8',
  },
];

export const HowToBuy = () => {
  return (
    <section className="px-6 py-12 sm:px-12 sm:pt-8 lg:px-24 2xl:px-36">
      <div className="flex flex-col items-start justify-start gap-4">
        <UiP variant="style_7" className="text-nice-red">
          چگونه کالا را بخرم؟
        </UiP>

        <UiUl className="">
          {howToBySteps.map((step) => (
            <UiLi key={step.id} className="" variant="style_1">
              {step.fa_txt}
            </UiLi>
          ))}
        </UiUl>
      </div>
    </section>
  );
};
