'use client';

import { UiLi, UiP, UiUl } from '@/components/shared/ui';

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
    <section className="route-padding pt-12 pb-48">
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
