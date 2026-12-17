'use client';

import { UiButton } from './ui/ui-button';
import { UiP } from './ui/ui-p';
import { UiSpan } from './ui/ui-span';

export const UiError = () => {
  return (
    <div className="flex h-screen w-full items-center justify-center gap-0">
      <div className="flex h-fit w-fit flex-col items-center justify-center gap-4">
        <UiSpan
          variant="style_6"
          className="text-foreground-30! w-full pb-4 text-center text-[100px] font-bold"
        >
          404
        </UiSpan>
        <UiP
          variant="style_1"
          className="text-foreground/30! w-fit! text-center text-sm! font-medium!"
        >
          متاسفانه مشکلی در بارگزاری صفحه بوجود آمده است!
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
