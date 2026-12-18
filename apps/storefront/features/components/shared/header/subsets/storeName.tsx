import { UiButton, UiHeading, UiImage, UiSpan } from '@/components/shared/ui';
import { AppRoutes } from '@/constants/appRoues';
import siteLogo from '@/public/assets/header/site_logo.webp';
import { useRouter } from 'nextjs-toploader/app';

const StoreName = () => {
  const { push } = useRouter();

  return (
    <div className="flex items-center justify-start gap-2">
      <UiButton
        variant="style_2"
        className="h-full w-fit cursor-pointer p-0!"
        onClick={() => push(AppRoutes.home)}
      >
        <UiImage
          alt=""
          src={siteLogo}
          width={300}
          height={300}
          className="size-10 min-h-10 min-w-10 shrink-0 rounded-full sm:size-14 sm:min-w-14"
          variant="style_2"
        />
      </UiButton>
      <div className="flex min-w-0 flex-col items-start">
        <UiHeading type="h1" variant="style_1" className="sm:text-foreground/70 text-white">
          فروشگاه عمو محسن
        </UiHeading>
        <UiSpan className="hidden whitespace-nowrap sm:flex" variant="style_1">
          فروش محصولات مختلف
        </UiSpan>
      </div>
    </div>
  );
};

export default StoreName;
