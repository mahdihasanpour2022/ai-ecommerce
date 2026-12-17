'use client';

import { UiAccordion, UiP } from '@/components/shared/ui';

interface QuestionResponse {
  id: string;
  question: string;
  response: string;
}

const faqs: QuestionResponse[] = [
  {
    id: 'faq-1',
    question: 'امکان مرجوع کردن کالا وجود دارد؟',
    response: 'بله ، اگر خریدار هزینه ارسال مرجوعی را پرداخت نماید.',
  },
  {
    id: 'faq-2',
    question: 'ایا تمام محصولات برند هستند؟',
    response: 'خیر',
  },
  {
    id: 'faq-3',
    question: 'تحویل سفارش چقدر زمان خواهد برد؟',
    response: 'نهایتا 3 روز کاری',
  },
];

export const Faq = () => {
  return (
    <section className="route-padding pt-12 pb-12">
      <UiP variant="style_7" className="border-nice-red w-fit border-b-2 pb-1">
        پرسش های متداول:
      </UiP>
      <UiAccordion allowMultiple={false} className="pt-4">
        {faqs.map((faq) => (
          <UiAccordion.Item id={faq.id} key={faq.id}>
            <UiAccordion.Trigger id={faq.id}>{faq.question}</UiAccordion.Trigger>
            <UiAccordion.Content id={faq.id}>{faq.response}</UiAccordion.Content>
          </UiAccordion.Item>
        ))}
      </UiAccordion>
    </section>
  );
};
