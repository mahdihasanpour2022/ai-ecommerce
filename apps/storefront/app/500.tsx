'use client';

import { UiButton, UiP, UiSpan } from '@/components/shared/ui';

const Custom500 = () => {
  return (
    <div className="flex h-screen w-full items-center justify-center gap-0">
      <div className="flex h-fit w-fit flex-col items-center justify-center gap-4">
        <UiSpan
          variant="style_6"
          className="text-foreground-30! w-full pb-4 text-center text-[100px] font-bold"
        >
          500-خطای سرور
        </UiSpan>
        <UiP
          variant="style_1"
          className="text-foreground/30! w-fit! text-center text-sm! font-medium!"
        >
          خطای داخلی سرور رخ داده است !
        </UiP>
        <UiButton
          className="w-full text-base"
          variant="style_5"
          onClick={() => window.location.reload()}
        >
          تلاش مجدد
        </UiButton>
      </div>
    </div>
  );
};

export default Custom500;
