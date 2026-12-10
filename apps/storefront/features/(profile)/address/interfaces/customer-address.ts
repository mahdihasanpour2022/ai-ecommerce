import type { ApiResponse } from '@/app/http/api-response';

export interface LocationOption {
  readonly id: string;
  readonly name: string;
}

export interface CustomerAddress {
  readonly id: string;
  readonly title: string;
  readonly provinceId: string;
  readonly provinceName: string;
  readonly cityId: string;
  readonly cityName: string;
  readonly isDefault: boolean;
  readonly fullAddress: string;
  readonly addressLine: string;
  readonly plaque: string;
  readonly postalCode: string;
  readonly unit: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface CustomerAddressInput {
  readonly title: string;
  readonly provinceId: string;
  readonly cityId: string;
  readonly addressLine: string;
  readonly plaque: string;
  readonly postalCode: string;
  readonly unit?: string;
}

export type CustomerAddressUpdate = Partial<CustomerAddressInput>;
export type CustomerAddressesResponse = ApiResponse<readonly CustomerAddress[], null, null>;
export type CustomerAddressResponse = ApiResponse<null, CustomerAddress, null>;
export type CustomerAddressDeleteResponse = ApiResponse<null, null, null>;
export type LocationsResponse = ApiResponse<readonly LocationOption[], null, null>;
