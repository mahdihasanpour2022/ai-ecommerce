import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { ServerResponse } from 'node:http';

import {
  AUTHENTICATION_CONTEXT,
  type AuthenticatedRequest,
} from '../authentication/authentication-context.js';
import { INSUFFICIENT_PERMISSION_MESSAGE } from '../authentication/authentication.constants.js';
import { AuthenticationError } from '../authentication/authentication.errors.js';
import {
  safeInternalHttpException,
  toAuthenticationHttpException,
} from '../authentication/authentication-http.js';
import { CsrfService } from '../authentication/csrf.service.js';
import { ProtectedAuthenticationService } from '../authentication/protected-authentication.service.js';

@Injectable()
export class CustomerManagementAccessGuard implements CanActivate {
  constructor(
    private readonly authentication: ProtectedAuthenticationService,
    private readonly csrf: CsrfService,
  ) {}

  // مجوز جاری را در Backend بررسی می‌کند تا مسیر خواندن مشتریان به‌صورت پیش‌فرض بسته بماند.
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    context.switchToHttp().getResponse<ServerResponse>().setHeader('Cache-Control', 'no-store');
    try {
      const current = await this.authentication.authenticateAccess(request);
      if (!current.permissions.includes('customer.read')) {
        throw new AuthenticationError(
          403,
          'INSUFFICIENT_PERMISSION',
          INSUFFICIENT_PERMISSION_MESSAGE,
        );
      }
      this.csrf.assertUnsafeRequest(request, current.csrfTokenHash);
      request[AUTHENTICATION_CONTEXT] = current;
      return true;
    } catch (error) {
      if (error instanceof AuthenticationError) throw toAuthenticationHttpException(error);
      throw safeInternalHttpException();
    }
  }
}
