const locationRootKey = ['locations'] as const;

export const locationKeys = {
  all: locationRootKey,
  provinces: [...locationRootKey, 'provinces'] as const,
  cities: (provinceId: string) => [...locationRootKey, 'cities', provinceId] as const,
};
