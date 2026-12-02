import { UiButton, UiImage } from '@/components/shared/ui';
import type { Variants } from '@/features/products/product/interfaces/productById';
import { useCallback, useRef, useState } from 'react';
import { ProductImagePreviewModal } from './productImagePreviewModal';

interface MainProductImageProps {
  src: string;
  alt: string;
  variants: readonly Variants[];
  selectedVariantId: string | undefined;
  onSelectVariant: (variant: Variants) => void;
}

const MainImage = ({ src, alt }: Pick<MainProductImageProps, 'src' | 'alt'>) => {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <UiImage
      className={`w-full rounded-xl object-contain transition-opacity duration-300 ease-out motion-reduce:transition-none ${
        isLoaded ? 'opacity-100' : 'opacity-0'
      }`}
      src={src}
      alt={alt}
      width={350}
      height={350}
      fetchPriority="high"
      unoptimized={true}
      draggable={false}
      onLoad={() => setIsLoaded(true)}
    />
  );
};

export const MainProductImage = ({
  src,
  alt,
  variants,
  selectedVariantId,
  onSelectVariant,
}: MainProductImageProps) => {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closePreview = useCallback(() => setIsPreviewOpen(false), []);

  return (
    <>
      <UiButton
        ref={triggerRef}
        size="none"
        variant="style_11"
        className="h-auto w-full!"
        aria-label="نمایش تمام‌صفحه تصویر محصول"
        onClick={() => setIsPreviewOpen(true)}
      >
        <MainImage key={src} src={src} alt={alt} />
      </UiButton>

      <ProductImagePreviewModal
        isOpen={isPreviewOpen}
        src={src}
        alt={alt}
        variants={variants}
        selectedVariantId={selectedVariantId}
        triggerRef={triggerRef}
        onSelectVariant={onSelectVariant}
        onClose={closePreview}
      />
    </>
  );
};
