import { Injectable } from '@nestjs/common';

import { LocationRepository } from './location.repository.js';

@Injectable()
export class LocationService {
  constructor(private readonly repository: LocationRepository) {}

  // دادهٔ مرجع را فقط با شناسه و نام و ترتیب ثابت در اختیار مصرف‌کننده می‌گذارد.
  listProvinces() {
    return this.repository.listProvinces();
  }

  // شهرهای متعلق به استان انتخاب‌شده را بدون فیلدهای اضافی برمی‌گرداند.
  listCities(provinceId: string) {
    return this.repository.listCities(provinceId);
  }
}
