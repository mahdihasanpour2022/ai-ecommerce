export interface CustomerFilters {
  readonly firstName?: string;
  readonly lastName?: string;
  readonly mobile?: string;
}

export const CUSTOMER_FILTER_PARAMETER_NAMES = ['firstName', 'lastName', 'mobile'] as const;
