import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpException,
  Inject,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBody,
  ApiCookieAuth,
  ApiExtraModels,
  ApiHeader,
  ApiOperation,
  ApiResponse,
  ApiTags,
  getSchemaPath,
} from '@nestjs/swagger';
import type { IncomingMessage, ServerResponse } from 'node:http';

import type { ApiEnvironment } from '../config/environment.js';
import { API_ENVIRONMENT } from '../config/tokens.js';
import { AccessAuthenticationGuard } from './access-authentication.guard.js';
import {
  ADMIN_OTP_FLOW_COOKIE_NAME,
  ADMIN_OTP_FLOW_COOKIE_PATH,
  ADMIN_OTP_FLOW_FETCHED_MESSAGE,
  ADMIN_OTP_REQUESTED_MESSAGE,
  ADMIN_OTP_SEND_UNAVAILABLE_MESSAGE,
  ADMIN_OTP_VERIFIED_MESSAGE,
} from './admin-otp.constants.js';
import {
  AdminMobileRequiredFlowDto,
  AdminOtpPendingFlowDto,
  AdminOtpRequestDto,
  AdminOtpRequestResponseDto,
  AdminOtpVerifyDto,
  type AdminOtpFlowResponse,
  maskAdminMobile,
  parseAdminOtpCode,
  parseAdminOtpRequest,
} from './admin-otp.dto.js';
import { AdminOtpSecurity, type AdminOtpIpReservation } from './admin-otp.security.js';
import { AdminOtpService } from './admin-otp.service.js';
import {
  ACCESS_COOKIE_NAME,
  CSRF_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
} from './authentication.constants.js';
import {
  CurrentAuthenticationContext,
  type CurrentAuthentication,
} from './authentication-context.js';
import { AuthenticationError } from './authentication.errors.js';
import { readCookie } from './cookie.js';
import { safeInternalHttpException, toAuthenticationHttpException } from './authentication-http.js';
import { AuthenticationService } from './authentication.service.js';
import { BootstrapAuthenticationService } from './bootstrap-authentication.service.js';
import { LoginSecurity } from './login-security.js';
import { LogoutAuthenticationService } from './logout-authentication.service.js';
import { ApiErrorDto, LoginRequestDto, LoginResponseDto, parseLoginRequest } from './login.dto.js';
import {
  CsrfResponseDto,
  AuthenticationBootstrapResponseDto,
  CurrentAuthenticationResponseDto,
} from './protected-authentication.dto.js';
import { ProtectedAuthenticationService } from './protected-authentication.service.js';
import { RefreshAuthenticationService } from './refresh-authentication.service.js';
import { ApiSuccess } from '../http/api-response.js';

interface ErrorEnvelope {
  statusCode: number;
  code: string;
  message: string;
  details: string[];
}

@ApiTags('common / authentication')
@ApiExtraModels(AdminMobileRequiredFlowDto, AdminOtpPendingFlowDto)
@Controller('auth')
export class AuthenticationController {
  constructor(
    private readonly authentication: AuthenticationService,
    private readonly adminOtp: AdminOtpService,
    private readonly adminOtpSecurity: AdminOtpSecurity,
    private readonly bootstrapAuthentication: BootstrapAuthenticationService,
    private readonly protectedAuthentication: ProtectedAuthenticationService,
    private readonly refreshAuthentication: RefreshAuthenticationService,
    private readonly logoutAuthentication: LogoutAuthenticationService,
    private readonly security: LoginSecurity,
    @Inject(API_ENVIRONMENT) private readonly environment: ApiEnvironment,
  ) {}

  @Post('logout')
  @HttpCode(200)
  @ApiSuccess({ code: 'LOGOUT_SUCCESS', message: 'خروج با موفقیت انجام شد.', kind: 'none' })
  @ApiCookieAuth('adminRefresh')
  @ApiHeader({
    name: 'X-CSRF-Token',
    required: true,
    description: 'Current session-bound CSRF credential read from the Strict CSRF cookie.',
    schema: { type: 'string' },
  })
  @ApiOperation({ summary: 'Revoke and clear the current browser session' })
  @ApiResponse({
    status: 200,
    description: 'Current known session revoked idempotently and both cookies cleared.',
    headers: {
      'Set-Cookie': {
        description: 'Expired host-only Access and Refresh HttpOnly cookies.',
        schema: { type: 'string' },
      },
      'Cache-Control': {
        description: 'Always no-store.',
        schema: { type: 'string', example: 'no-store' },
      },
    },
  })
  @ApiResponse({ status: 401, type: ApiErrorDto, description: 'Unknown authentication session.' })
  @ApiResponse({ status: 403, type: ApiErrorDto, description: 'CSRF validation failure.' })
  @ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure response.' })
  async logout(
    @Req() request: IncomingMessage,
    @Res({ passthrough: true }) response: ServerResponse,
  ): Promise<void> {
    response.setHeader('Cache-Control', 'no-store');
    try {
      await this.logoutAuthentication.logout(request);
      response.setHeader('Set-Cookie', [
        this.serializeExpiredCookie(ACCESS_COOKIE_NAME),
        this.serializeExpiredCookie(REFRESH_COOKIE_NAME),
        this.serializeExpiredCsrfCookie(),
      ]);
    } catch (error) {
      if (error instanceof AuthenticationError) throw toAuthenticationHttpException(error);
      throw safeInternalHttpException();
    }
  }

  @Post('bootstrap')
  @HttpCode(200)
  @ApiSuccess({
    code: 'AUTHENTICATION_BOOTSTRAPPED',
    message: 'نشست کاربری با موفقیت بررسی شد.',
    kind: 'single',
  })
  @ApiCookieAuth('adminRefresh')
  @ApiOperation({ summary: 'Validate or recover the current Admin browser session' })
  @ApiResponse({
    status: 200,
    type: AuthenticationBootstrapResponseDto,
    description:
      'Returns current identity/authorization and CSRF state; refreshes credentials when required.',
    headers: {
      'Set-Cookie': {
        description: 'Readable CSRF cookie and, when refreshed, replacement HttpOnly credentials.',
        schema: { type: 'string' },
      },
      'Cache-Control': {
        description: 'Always no-store.',
        schema: { type: 'string', example: 'no-store' },
      },
    },
  })
  @ApiResponse({ status: 401, type: ApiErrorDto, description: 'Authentication/session failure.' })
  @ApiResponse({ status: 403, type: ApiErrorDto, description: 'Origin or permission failure.' })
  @ApiResponse({ status: 429, type: ApiErrorDto, description: 'Refresh throttle response.' })
  @ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure response.' })
  async bootstrap(
    @Req() request: IncomingMessage,
    @Res({ passthrough: true }) response: ServerResponse,
  ): Promise<AuthenticationBootstrapResponseDto> {
    response.setHeader('Cache-Control', 'no-store');
    try {
      const result = await this.bootstrapAuthentication.bootstrap(request);
      const cookies = [
        this.serializeCsrfCookie(result.csrfToken, result.authentication.sessionExpiresAt),
      ];
      if (result.credentials !== null) {
        cookies.unshift(
          this.serializeCookie(
            ACCESS_COOKIE_NAME,
            result.credentials.accessToken,
            result.credentials.accessExpiresAt,
          ),
          this.serializeCookie(
            REFRESH_COOKIE_NAME,
            result.credentials.refreshToken,
            result.credentials.sessionExpiresAt,
          ),
        );
      }
      response.setHeader('Set-Cookie', cookies);
      return this.authenticationResponse(result.authentication, result.csrfToken);
    } catch (error) {
      if (error instanceof AuthenticationError) {
        if (error.retryAfterSeconds !== undefined) {
          response.setHeader('Retry-After', String(error.retryAfterSeconds));
        }
        throw toAuthenticationHttpException(error);
      }
      throw safeInternalHttpException();
    }
  }

  @Post('refresh')
  @HttpCode(200)
  @ApiSuccess({ code: 'TOKEN_REFRESHED', message: 'نشست با موفقیت تمدید شد.', kind: 'none' })
  @ApiCookieAuth('adminRefresh')
  @ApiHeader({
    name: 'X-CSRF-Token',
    required: true,
    description: 'Current session-bound CSRF credential read from the Strict CSRF cookie.',
    schema: { type: 'string' },
  })
  @ApiOperation({ summary: 'Rotate or narrowly recover the current Refresh credential' })
  @ApiResponse({
    status: 200,
    description: 'Credentials rotated or latest in-grace credential safely reissued.',
    headers: {
      'Set-Cookie': {
        description: 'Replacement host-only Access and Refresh HttpOnly cookies.',
        schema: { type: 'string' },
      },
      'Cache-Control': {
        description: 'Always no-store.',
        schema: { type: 'string', example: 'no-store' },
      },
    },
  })
  @ApiResponse({ status: 401, type: ApiErrorDto, description: 'Refresh/session failure or reuse.' })
  @ApiResponse({ status: 403, type: ApiErrorDto, description: 'CSRF or permission failure.' })
  @ApiResponse({
    status: 429,
    type: ApiErrorDto,
    description: 'Generic refresh throttle response.',
    headers: {
      'Retry-After': {
        description: 'Seconds until another attempt is allowed.',
        schema: { type: 'integer', minimum: 1 },
      },
    },
  })
  @ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure response.' })
  async refresh(
    @Req() request: IncomingMessage,
    @Res({ passthrough: true }) response: ServerResponse,
  ): Promise<void> {
    response.setHeader('Cache-Control', 'no-store');
    try {
      const credentials = await this.refreshAuthentication.refresh(request);
      response.setHeader('Set-Cookie', [
        this.serializeCookie(
          ACCESS_COOKIE_NAME,
          credentials.accessToken,
          credentials.accessExpiresAt,
        ),
        this.serializeCookie(
          REFRESH_COOKIE_NAME,
          credentials.refreshToken,
          credentials.sessionExpiresAt,
        ),
      ]);
    } catch (error) {
      if (error instanceof AuthenticationError) {
        if (error.retryAfterSeconds !== undefined) {
          response.setHeader('Retry-After', String(error.retryAfterSeconds));
        }
        throw toAuthenticationHttpException(error);
      }
      throw safeInternalHttpException();
    }
  }

  @Get('csrf')
  @ApiSuccess({
    code: 'CSRF_TOKEN_FETCHED',
    message: 'توکن امنیتی با موفقیت دریافت شد.',
    kind: 'single',
  })
  @ApiCookieAuth('adminRefresh')
  @ApiOperation({ summary: 'Bootstrap the current session CSRF token without rotation' })
  @ApiResponse({
    status: 200,
    type: CsrfResponseDto,
    description: 'Returns the existing session-bound token after Refresh/session validation.',
    headers: {
      'Cache-Control': {
        description: 'Always no-store.',
        schema: { type: 'string', example: 'no-store' },
      },
    },
  })
  @ApiResponse({ status: 401, type: ApiErrorDto, description: 'Authentication/session failure.' })
  @ApiResponse({ status: 403, type: ApiErrorDto, description: 'Current Admin lacks access.' })
  @ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure response.' })
  async csrf(
    @Req() request: IncomingMessage,
    @Res({ passthrough: true }) response: ServerResponse,
  ): Promise<CsrfResponseDto> {
    response.setHeader('Cache-Control', 'no-store');
    try {
      const result = await this.protectedAuthentication.bootstrapCsrf(request);
      response.setHeader(
        'Set-Cookie',
        this.serializeCsrfCookie(result.csrfToken, result.authentication.sessionExpiresAt),
      );
      return { csrfToken: result.csrfToken };
    } catch (error) {
      if (error instanceof AuthenticationError) throw toAuthenticationHttpException(error);
      throw safeInternalHttpException();
    }
  }

  @Get('me')
  @ApiSuccess({
    code: 'CURRENT_ADMIN_FETCHED',
    message: 'اطلاعات کاربر با موفقیت دریافت شد.',
    kind: 'single',
  })
  @UseGuards(AccessAuthenticationGuard)
  @ApiCookieAuth('adminAccess')
  @ApiOperation({ summary: 'Return current Admin identity and effective authorization' })
  @ApiResponse({
    status: 200,
    type: CurrentAuthenticationResponseDto,
    description: 'Current server-authoritative Admin identity, Roles, and Permissions.',
    headers: {
      'Cache-Control': {
        description: 'Always no-store.',
        schema: { type: 'string', example: 'no-store' },
      },
    },
  })
  @ApiResponse({ status: 401, type: ApiErrorDto, description: 'Access/session/Admin failure.' })
  @ApiResponse({ status: 403, type: ApiErrorDto, description: 'Insufficient current permission.' })
  @ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure response.' })
  me(
    @CurrentAuthenticationContext() authentication: CurrentAuthentication,
    @Res({ passthrough: true }) response: ServerResponse,
  ): CurrentAuthenticationResponseDto {
    response.setHeader('Cache-Control', 'no-store');
    return {
      admin: { ...authentication.admin },
      authorization: {
        roles: [...authentication.roles],
        permissions: [...authentication.permissions],
      },
    };
  }

  @Post('otp/request')
  @HttpCode(200)
  @ApiSuccess({ code: 'OTP_REQUESTED', message: ADMIN_OTP_REQUESTED_MESSAGE, kind: 'single' })
  @ApiOperation({ summary: 'Request an OTP for an eligible Admin mobile' })
  @ApiBody({ type: AdminOtpRequestDto })
  @ApiResponse({ status: 200, type: AdminOtpRequestResponseDto, description: 'OTP challenge created and accepted by the provider.' })
  @ApiResponse({ status: 403, type: ApiErrorDto, description: 'ADMIN_ACCESS_REQUIRED or untrusted request boundary.' })
  @ApiResponse({ status: 422, type: ApiErrorDto, description: 'Invalid mobile number.' })
  @ApiResponse({ status: 429, type: ApiErrorDto, description: 'Mobile/IP throttle or resend cooldown.' })
  @ApiResponse({ status: 503, type: ApiErrorDto, description: 'OTP delivery unavailable.' })
  @ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure response.' })
  // مرز درخواست، محدودسازی IP و صدور flow cookie امن را بدون افشای Challenge هماهنگ می‌کند.
  async requestAdminOtp(
    @Body() body: unknown,
    @Req() request: IncomingMessage,
    @Res({ passthrough: true }) response: ServerResponse,
  ): Promise<AdminOtpRequestResponseDto> {
    response.setHeader('Cache-Control', 'no-store');
    let reservation: AdminOtpIpReservation | undefined;
    let settled = false;
    try {
      this.security.assertRequestBoundary(request);
      const mobile = parseAdminOtpRequest(body);
      reservation = this.adminOtpSecurity.reserve(request);
      const result = await this.adminOtp.request(mobile);
      this.adminOtpSecurity.commit(reservation);
      settled = true;
      response.setHeader('Set-Cookie', this.serializeAdminOtpFlowCookie(result.flowToken, result.expiresAt));
      if (result.deliveryStatus !== 'ACCEPTED') {
        if (result.deliveryStatus === 'REJECTED') response.setHeader('Set-Cookie', this.serializeExpiredAdminOtpFlowCookie());
        throw new AuthenticationError(503, 'OTP_SEND_UNAVAILABLE', ADMIN_OTP_SEND_UNAVAILABLE_MESSAGE);
      }
      return { stage: 'OTP_PENDING', maskedMobile: maskAdminMobile(result.mobile), expiresAt: result.expiresAt.toISOString(), resendAvailableAt: result.resendAvailableAt.toISOString() };
    } catch (error) {
      if (reservation !== undefined && !settled) {
        if (error instanceof AuthenticationError && error.code === 'ADMIN_ACCESS_REQUIRED') this.adminOtpSecurity.commit(reservation);
        else this.adminOtpSecurity.release(reservation);
      }
      throw this.adminOtpHttpError(error, response);
    }
  }

  @Post('otp/verify')
  @HttpCode(200)
  @ApiSuccess({ code: 'LOGIN_SUCCESS', message: ADMIN_OTP_VERIFIED_MESSAGE, kind: 'single' })
  @ApiOperation({ summary: 'Verify an Admin OTP and establish the existing Admin session' })
  @ApiBody({ type: AdminOtpVerifyDto })
  @ApiResponse({ status: 200, type: AuthenticationBootstrapResponseDto, description: 'Admin session cookies and current authentication are issued.' })
  @ApiResponse({ status: 401, type: ApiErrorDto, description: 'Invalid or consumed flow.' })
  @ApiResponse({ status: 403, type: ApiErrorDto, description: 'Admin access was revoked.' })
  @ApiResponse({ status: 410, type: ApiErrorDto, description: 'Expired OTP.' })
  @ApiResponse({ status: 422, type: ApiErrorDto, description: 'Invalid OTP.' })
  @ApiResponse({ status: 429, type: ApiErrorDto, description: 'OTP attempts exceeded.' })
  @ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure response.' })
  // کد را با flow HttpOnly مصرف و credentialهای Session موجود را فقط در cookieها صادر می‌کند.
  async verifyAdminOtp(
    @Body() body: unknown,
    @Req() request: IncomingMessage,
    @Res({ passthrough: true }) response: ServerResponse,
  ): Promise<AuthenticationBootstrapResponseDto> {
    response.setHeader('Cache-Control', 'no-store');
    try {
      this.security.assertRequestBoundary(request);
      const flow = readCookie(request, ADMIN_OTP_FLOW_COOKIE_NAME);
      if (flow.kind !== 'present' || !/^[A-Za-z0-9_-]{43}$/u.test(flow.value)) throw new AuthenticationError(401, 'AUTH_FLOW_INVALID', 'فرایند ورود معتبر نیست. لطفاً دوباره شماره موبایل را وارد کنید.');
      const parsed = parseAdminOtpCode(body);
      const credentials = await this.adminOtp.verify(flow.value, parsed.code, parsed.validFormat);
      response.setHeader('Set-Cookie', [
        this.serializeExpiredAdminOtpFlowCookie(),
        this.serializeCookie(ACCESS_COOKIE_NAME, credentials.accessToken, credentials.accessExpiresAt),
        this.serializeCookie(REFRESH_COOKIE_NAME, credentials.refreshToken, credentials.sessionExpiresAt),
        this.serializeCsrfCookie(credentials.csrfToken, credentials.sessionExpiresAt),
      ]);
      const current = await this.protectedAuthentication.authenticateSession(credentials.sessionId);
      return this.authenticationResponse(current, credentials.csrfToken);
    } catch (error) {
      if (error instanceof AuthenticationError && ['AUTH_FLOW_INVALID', 'OTP_EXPIRED', 'OTP_ATTEMPTS_EXCEEDED', 'ADMIN_ACCESS_REQUIRED'].includes(error.code)) response.setHeader('Set-Cookie', this.serializeExpiredAdminOtpFlowCookie());
      throw this.adminOtpHttpError(error, response);
    }
  }

  @Get('otp/flow')
  @ApiSuccess({ code: 'OTP_FLOW_FETCHED', message: ADMIN_OTP_FLOW_FETCHED_MESSAGE, kind: 'single' })
  @ApiOperation({ summary: 'Recover the current Admin OTP login stage' })
  @ApiResponse({ status: 200, schema: { oneOf: [{ $ref: getSchemaPath(AdminMobileRequiredFlowDto) }, { $ref: getSchemaPath(AdminOtpPendingFlowDto) }] } })
  @ApiResponse({ status: 403, type: ApiErrorDto, description: 'Untrusted request boundary.' })
  @ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure response.' })
  // مرحله قابل نمایش را فقط از flow cookie و Challenge معتبر بازیابی می‌کند.
  async adminOtpFlow(@Req() request: IncomingMessage, @Res({ passthrough: true }) response: ServerResponse): Promise<AdminOtpFlowResponse> {
    response.setHeader('Cache-Control', 'no-store');
    try {
      this.security.assertRequestBoundary(request);
      const flow = readCookie(request, ADMIN_OTP_FLOW_COOKIE_NAME);
      if (flow.kind !== 'present' || !/^[A-Za-z0-9_-]{43}$/u.test(flow.value)) return { stage: 'MOBILE_REQUIRED' };
      const challenge = await this.adminOtp.flow(flow.value);
      if (challenge === null || challenge.adminUser.mobile === null) {
        response.setHeader('Set-Cookie', this.serializeExpiredAdminOtpFlowCookie());
        return { stage: 'MOBILE_REQUIRED' };
      }
      return { stage: 'OTP_PENDING', maskedMobile: maskAdminMobile(challenge.adminUser.mobile), expiresAt: challenge.expiresAt.toISOString(), resendAvailableAt: challenge.resendAvailableAt.toISOString() };
    } catch (error) { throw this.adminOtpHttpError(error, response); }
  }

  @Post('login')
  @HttpCode(200)
  @ApiSuccess({ code: 'LOGIN_SUCCESS', message: 'ورود با موفقیت انجام شد.', kind: 'single' })
  @ApiOperation({ summary: 'Establish an Admin browser session' })
  @ApiBody({ type: LoginRequestDto })
  @ApiResponse({
    status: 200,
    type: LoginResponseDto,
    description: 'Session established. Authentication tokens are issued only as HttpOnly cookies.',
    headers: {
      'Set-Cookie': {
        description: 'Host-only Access and Refresh HttpOnly cookies.',
        schema: { type: 'string' },
      },
      'Cache-Control': {
        description: 'Always no-store.',
        schema: { type: 'string', example: 'no-store' },
      },
    },
  })
  @ApiResponse({ status: 400, type: ApiErrorDto, description: 'Malformed login request.' })
  @ApiResponse({
    status: 403,
    type: ApiErrorDto,
    description: 'Untrusted Origin/Referer or Fetch Metadata.',
  })
  @ApiResponse({
    status: 401,
    type: ApiErrorDto,
    description: 'Generic invalid credentials response.',
  })
  @ApiResponse({
    status: 429,
    type: ApiErrorDto,
    description: 'Generic authentication throttle response.',
    headers: {
      'Retry-After': {
        description: 'Seconds until another attempt is allowed.',
        schema: { type: 'integer', minimum: 1 },
      },
    },
  })
  @ApiResponse({ status: 500, type: ApiErrorDto, description: 'Safe internal failure response.' })
  async login(
    @Body() body: unknown,
    @Req() request: IncomingMessage,
    @Res({ passthrough: true }) response: ServerResponse,
  ): Promise<LoginResponseDto> {
    response.setHeader('Cache-Control', 'no-store');
    try {
      this.security.assertRequestBoundary(request);
      this.security.consumeIpAttempt(request);
      const input = parseLoginRequest(body);
      const credentials = await this.authentication.login(input);
      response.setHeader('Set-Cookie', [
        this.serializeCookie(
          ACCESS_COOKIE_NAME,
          credentials.accessToken,
          credentials.accessExpiresAt,
        ),
        this.serializeCookie(
          REFRESH_COOKIE_NAME,
          credentials.refreshToken,
          credentials.sessionExpiresAt,
        ),
        this.serializeCsrfCookie(credentials.csrfToken, credentials.sessionExpiresAt),
      ]);
      const current = await this.protectedAuthentication.authenticateSession(credentials.sessionId);
      return this.authenticationResponse(current, credentials.csrfToken);
    } catch (error) {
      if (error instanceof AuthenticationError) {
        if (error.retryAfterSeconds !== undefined) {
          response.setHeader('Retry-After', String(error.retryAfterSeconds));
        }
        throw new HttpException(this.errorEnvelope(error), error.statusCode);
      }
      throw new HttpException(
        {
          statusCode: 500,
          code: 'INTERNAL_SERVER_ERROR',
          message: 'خطای داخلی سرور رخ داد.',
          details: [],
        } satisfies ErrorEnvelope,
        500,
      );
    }
  }

  private errorEnvelope(error: AuthenticationError): ErrorEnvelope {
    return {
      statusCode: error.statusCode,
      code: error.code,
      message: error.message,
      details: [],
    };
  }

  private adminOtpHttpError(error: unknown, response: ServerResponse): HttpException {
    if (error instanceof AuthenticationError) {
      if (error.retryAfterSeconds !== undefined) response.setHeader('Retry-After', String(error.retryAfterSeconds));
      return toAuthenticationHttpException(error);
    }
    return safeInternalHttpException();
  }

  private serializeAdminOtpFlowCookie(value: string, expiresAt: Date): string {
    return [
      `${ADMIN_OTP_FLOW_COOKIE_NAME}=${value}`,
      `Path=${ADMIN_OTP_FLOW_COOKIE_PATH}`,
      `Max-Age=${Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000))}`,
      `Expires=${expiresAt.toUTCString()}`,
      'HttpOnly',
      'SameSite=Strict',
      ...(this.environment.nodeEnv === 'production' ? ['Secure'] : []),
    ].join('; ');
  }

  private serializeExpiredAdminOtpFlowCookie(): string {
    return [
      `${ADMIN_OTP_FLOW_COOKIE_NAME}=`,
      `Path=${ADMIN_OTP_FLOW_COOKIE_PATH}`,
      'Max-Age=0',
      'Expires=Thu, 01 Jan 1970 00:00:00 GMT',
      'HttpOnly',
      'SameSite=Strict',
      ...(this.environment.nodeEnv === 'production' ? ['Secure'] : []),
    ].join('; ');
  }

  private authenticationResponse(
    authentication: CurrentAuthentication,
    csrfToken: string,
  ): AuthenticationBootstrapResponseDto {
    return {
      csrfToken,
      admin: { ...authentication.admin },
      authorization: {
        roles: [...authentication.roles],
        permissions: [...authentication.permissions],
      },
    };
  }

  private serializeCookie(name: string, value: string, expiresAt: Date): string {
    const secure = this.environment.nodeEnv === 'production';
    const maxAge = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
    return [
      `${name}=${value}`,
      'Path=/',
      `Max-Age=${maxAge}`,
      `Expires=${expiresAt.toUTCString()}`,
      'HttpOnly',
      'SameSite=Lax',
      ...(secure ? ['Secure'] : []),
    ].join('; ');
  }

  private serializeExpiredCookie(name: string): string {
    const secure = this.environment.nodeEnv === 'production';
    return [
      `${name}=`,
      'Path=/',
      'Max-Age=0',
      'Expires=Thu, 01 Jan 1970 00:00:00 GMT',
      'HttpOnly',
      'SameSite=Lax',
      ...(secure ? ['Secure'] : []),
    ].join('; ');
  }

  private serializeCsrfCookie(value: string, expiresAt: Date): string {
    const secure = this.environment.nodeEnv === 'production';
    const maxAge = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
    return [
      `${CSRF_COOKIE_NAME}=${value}`,
      'Path=/',
      `Max-Age=${maxAge}`,
      `Expires=${expiresAt.toUTCString()}`,
      'SameSite=Strict',
      ...(secure ? ['Secure'] : []),
    ].join('; ');
  }

  private serializeExpiredCsrfCookie(): string {
    const secure = this.environment.nodeEnv === 'production';
    return [
      `${CSRF_COOKIE_NAME}=`,
      'Path=/',
      'Max-Age=0',
      'Expires=Thu, 01 Jan 1970 00:00:00 GMT',
      'SameSite=Strict',
      ...(secure ? ['Secure'] : []),
    ].join('; ');
  }
}
