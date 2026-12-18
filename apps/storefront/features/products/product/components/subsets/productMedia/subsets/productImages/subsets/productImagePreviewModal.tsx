import { StorefrontModalWrapper } from '@/components/shared';
import { UiButton, UiImage } from '@/components/shared/ui';
import type { Variants } from '@/features/products/product/interfaces/productById';
import {
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';

interface ProductImagePreviewModalProps {
  isOpen: boolean;
  src: string;
  alt: string;
  variants: readonly Variants[];
  selectedVariantId: string | undefined;
  triggerRef: RefObject<HTMLButtonElement | null>;
  onSelectVariant: (variant: Variants) => void;
  onClose: () => void;
}

interface Position {
  x: number;
  y: number;
}

const PreviewImage = ({ src, alt }: Pick<ProductImagePreviewModalProps, 'src' | 'alt'>) => {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <UiImage
      className={`h-full max-h-full w-full object-contain transition-opacity duration-500 ease-out motion-reduce:transition-none ${
        isLoaded ? 'opacity-100' : 'opacity-0'
      }`}
      src={src}
      alt={alt}
      width={1200}
      height={1200}
      fetchPriority="high"
      unoptimized={true}
      draggable={false}
      onLoad={() => setIsLoaded(true)}
    />
  );
};

export const ProductImagePreviewModal = ({
  isOpen,
  src,
  alt,
  variants,
  selectedVariantId,
  triggerRef,
  onSelectVariant,
  onClose,
}: ProductImagePreviewModalProps) => {
  const [isZoomed, setIsZoomed] = useState(false);
  const [position, setPosition] = useState<Position>({ x: 0, y: 0 });
  const [transformOrigin, setTransformOrigin] = useState('50% 50%');
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const lastPointerRef = useRef<Position | null>(null);

  const closePreview = useCallback(() => {
    setIsZoomed(false);
    setPosition({ x: 0, y: 0 });
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const triggerElement = triggerRef.current;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closePreview();
        return;
      }

      if (event.key !== 'Tab') return;
      const focusableElements = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not(:disabled), [href], [tabindex]:not([tabindex="-1"])',
      );
      if (!focusableElements?.length) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement?.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      triggerElement?.focus();
    };
  }, [closePreview, isOpen, triggerRef]);

  const handleZoom = (event: ReactMouseEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (isZoomed) {
      setIsZoomed(false);
      setPosition({ x: 0, y: 0 });
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const originX = ((event.clientX - bounds.left) / bounds.width) * 100;
    const originY = ((event.clientY - bounds.top) / bounds.height) * 100;
    setTransformOrigin(`${originX}% ${originY}%`);
    setIsZoomed(true);
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!isZoomed) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    lastPointerRef.current = { x: event.clientX, y: event.clientY };
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const lastPointer = lastPointerRef.current;
    if (!isZoomed || !lastPointer) return;

    setPosition((currentPosition) => ({
      x: currentPosition.x + event.clientX - lastPointer.x,
      y: currentPosition.y + event.clientY - lastPointer.y,
    }));
    lastPointerRef.current = { x: event.clientX, y: event.clientY };
  };

  const finishDragging = (event: ReactPointerEvent<HTMLDivElement>) => {
    lastPointerRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleSelectVariant = (variant: Variants) => {
    setIsZoomed(false);
    setPosition({ x: 0, y: 0 });
    onSelectVariant(variant);
  };

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div className="reOverlay">
      <StorefrontModalWrapper
        aria-label="نمایش تصویر محصول"
        contentContainerClassName="relative max-w-none overflow-hidden bg-black! px-4 py-6 sm:px-6"
        closeOnEscape={false}
        fullscreen
        onClose={closePreview}
      >
        <div
          ref={dialogRef}
          className="h-full w-full"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closePreview();
          }}
        >
          <UiButton
            ref={closeButtonRef}
            size="icon"
            variant="style_11"
            className="absolute top-4 left-4 z-10 text-2xl text-white/75 sm:left-8"
            aria-label="بستن نمایش تصویر"
            onClick={closePreview}
          >
            ×
          </UiButton>

          <div className="mx-auto flex h-full w-full flex-col items-center! justify-center! gap-5">
            <div
              className={`max-h-4/5 w-full touch-none overflow-hidden rounded-xl sm:w-1/2 ${
                isZoomed && 'cursor-grab active:cursor-grabbing'
              }`}
              onDoubleClick={handleZoom}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishDragging}
              onPointerCancel={finishDragging}
            >
              <div
                className="h-full transition-transform duration-300 ease-out motion-reduce:transition-none"
                style={{
                  transform: `translate3d(${position.x}px, ${position.y}px, 0) scale(${isZoomed ? 1.5 : 1})`,
                  transformOrigin,
                }}
              >
                <PreviewImage key={src} src={src} alt={alt} />
              </div>
            </div>

            <div className="scrollbar-gray flex w-full max-w-3xl items-center justify-center gap-2 overflow-x-auto py-2">
              {variants.map((variant) => {
                if (!variant.image) return null;
                const isSelected = variant.id === selectedVariantId;

                return (
                  <UiButton
                    key={variant.id}
                    size="none"
                    variant="style_11"
                    className={`size-16! shrink-0 rounded-xl p-1 transition-colors sm:size-20! ${
                      isSelected && 'outline-nice-gray opacity-30 outline-2'
                    }`}
                    aria-label={`نمایش تصویر واریانت ${variant.color?.persianColorName ?? variant.size ?? ''}`}
                    aria-pressed={isSelected}
                    onClick={() => handleSelectVariant(variant)}
                  >
                    <UiImage
                      className="h-full w-full rounded-lg object-contain"
                      src={variant.image.url}
                      alt=""
                      width={160}
                      height={160}
                      unoptimized={true}
                    />
                  </UiButton>
                );
              })}
            </div>
          </div>
        </div>
      </StorefrontModalWrapper>
    </div>,
    document.body,
  );
};
