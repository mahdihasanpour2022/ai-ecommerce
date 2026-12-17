'use client';

import { UiP } from '@/components/shared/ui';
import { UiLi, UiUl } from '@/components/shared/ui/ui-ul';

interface Step {
  fa_txt: string;
  id: string;
}

const returnPolicyStep: Step[] = [
  {
    fa_txt:
      'امکان مرجوع کردن کالای خریداری شده ، تنها در صورت پرداخت هزینه ارسال کالای مرجوعی توسط خریدار ، امکان پذیر خواهد یود.',
    id: '-1',
  },
];

export const ReturnPolicy = () => {
  return (
    <section className="px-6 pt-12 pb-48 sm:px-12 sm:pt-8 lg:px-24 2xl:px-36">
      <div className="flex flex-col items-start justify-start gap-4">
        <UiP variant="style_7" className="text-nice-red">
          شرایط مرجوع کردن کالا چیست؟
        </UiP>

        <UiUl className="">
          {returnPolicyStep.map((step) => (
            <UiLi key={step.id} className="" variant="style_1">
              {step.fa_txt}
            </UiLi>
          ))}
        </UiUl>
      </div>
    </section>
  );
};
