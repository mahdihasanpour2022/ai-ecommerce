'use client';

import { UiAccordion } from '@/components/shared/ui/ui-accordion';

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
    response: 'خیز',
  },
  {
    id: 'faq-3',
    question: 'تحویل سفارش چقدر زمان خواهد برد؟',
    response: 'نهایتا 3 روز کاری',
  },
];

export const Faq = () => {
  return (
    <section className="px-6 pt-12 pb-48 sm:px-12 sm:pt-8 lg:px-24 2xl:px-36">
      <UiAccordion allowMultiple={false}>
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
