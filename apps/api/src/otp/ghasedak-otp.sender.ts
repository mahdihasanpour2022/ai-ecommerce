import type { OtpProviderEnvironment } from '../config/environment.js';
import type { OtpSender, SendOtpCommand, SendOtpOutcome } from './otp-sender.js';

const URL = 'https://gateway.ghasedak.me/rest/api/v1/WebService/SendOtpSMS';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;

export class GhasedakOtpSender implements OtpSender {
  constructor(private readonly environment: OtpProviderEnvironment, private readonly request: typeof fetch = fetch) {}

  // پاسخ provider را محدود و fail-closed تفسیر می‌کند تا نتیجه مبهم موفق تلقی نشود.
  async send(command: SendOtpCommand): Promise<SendOtpOutcome> {
    const match = /^\+98(9\d{9})$/u.exec(command.mobile);
    if (match === null || !/^\d{6}$/u.test(command.code) || !UUID.test(command.clientReferenceId)) return { status: 'REJECTED' };
    try {
      const response = await this.request(URL, {
        method: 'POST',
        headers: { Accept: 'application/json', ApiKey: this.environment.ghasedakApiKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ receptors: [{ mobile: `0${match[1]}`, clientReferenceId: command.clientReferenceId }], templateName: this.environment.ghasedakTemplateName, inputs: [{ param: 'Code', value: command.code }], udh: false }),
        signal: AbortSignal.timeout(8_000),
      });
      if (response.status >= 500) return { status: 'UNKNOWN' };
      if (!response.ok) return { status: 'REJECTED' };
      const text = await response.text();
      if (Buffer.byteLength(text, 'utf8') > 32_768) return { status: 'UNKNOWN' };
      const body = JSON.parse(text) as unknown;
      if (body === null || Array.isArray(body) || typeof body !== 'object') return { status: 'UNKNOWN' };
      const record = body as Record<string, unknown>;
      const success = record.IsSuccess ?? record.isSuccess;
      const status = record.StatusCode ?? record.statusCode;
      if (success === false) return { status: 'REJECTED' };
      return success === true && status === 200 ? { status: 'ACCEPTED' } : { status: 'UNKNOWN' };
    } catch { return { status: 'UNKNOWN' }; }
  }
}
