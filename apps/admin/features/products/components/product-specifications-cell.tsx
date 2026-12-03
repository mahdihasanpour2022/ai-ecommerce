import { UiButton } from '../../../app/components/shared/ui-button';
import { formatPersianInteger } from '../../../utils/number';
import type { ProductSpecifications } from '../interfaces/product-contract';

interface ProductSpecificationsCellProps {
  readonly mainSpecs: ProductSpecifications;
  readonly specificationCount: number;
  readonly productName: string;
  readonly onView: () => void;
}

// خلاصهٔ مرتب مشخصات را نمایش می‌دهد و جزئیات را فقط برای موارد پنهان در دسترس می‌گذارد.
export function ProductSpecificationsCell({
  mainSpecs,
  specificationCount,
  productName,
  onView,
}: ProductSpecificationsCellProps) {
  const visibleMainSpecs = mainSpecs.slice(0, 3);
  const hasSpecifications = specificationCount > 0 || visibleMainSpecs.length > 0;
  const hasHiddenSpecifications = specificationCount > visibleMainSpecs.length;

  if (!hasSpecifications) {
    return <span className="text-foreground-muted whitespace-nowrap">بدون مشخصات</span>;
  }

  return (
    <div className="flex min-w-48 max-w-64 flex-col gap-2">
      {visibleMainSpecs.length > 0 ? (
        <dl className="m-0 grid gap-1" aria-label={`مشخصات اصلی ${productName}`}>
          {visibleMainSpecs.map(({ title, description }) => (
            <div key={title} className="text-foreground flex min-w-0 gap-1 text-sm">
              <dt className="max-w-24 shrink-0 truncate font-bold" title={title}>
                {title}:
              </dt>
              <dd className="m-0 min-w-0 truncate" title={description}>
                {description}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-foreground-muted text-xs">
          {formatPersianInteger(specificationCount)} مشخصه
        </span>
        {hasHiddenSpecifications ? (
          <UiButton
            type="button"
            size="small"
            variant="ghost"
            className="min-h-0 p-0"
            aria-label={`مشاهده مشخصات ${productName}`}
            onClick={onView}
          >
            مشاهده مشخصات
          </UiButton>
        ) : null}
      </div>
    </div>
  );
}
