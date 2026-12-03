import { SetMetadata } from '@nestjs/common';
export const API_SUCCESS_METADATA = Symbol('api-success-metadata');
export const RAW_API_RESPONSE_METADATA = Symbol('raw-api-response-metadata');
export const ApiSuccess = (metadata) => SetMetadata(API_SUCCESS_METADATA, metadata);
export const RawApiResponse = () => SetMetadata(RAW_API_RESPONSE_METADATA, true);
