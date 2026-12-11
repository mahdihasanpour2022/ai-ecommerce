import { randomUUID } from 'node:crypto';
import type { IncomingMessage } from 'node:http';
import { Injectable } from '@nestjs/common';
import { ADMIN_OTP_IP_LIMIT_15_MINUTES, ADMIN_OTP_IP_LIMIT_24_HOURS, ADMIN_OTP_RATE_LIMITED_MESSAGE } from './admin-otp.constants.js';
import { AuthenticationError } from './authentication.errors.js';

interface Bucket { accepted: number[]; pending: Map<string, number> }
export interface AdminOtpIpReservation { readonly key: string; readonly id: string }

@Injectable()
export class AdminOtpSecurity {
  private readonly buckets = new Map<string, Bucket>();

  // ظرفیت IP را پیش از lookup هویت رزرو می‌کند تا درخواست‌های هم‌زمان سقف را دور نزنند.
  reserve(request: IncomingMessage, now = Date.now()): AdminOtpIpReservation {
    const key = request.socket.remoteAddress ?? 'unknown';
    const bucket =
      this.buckets.get(key) ?? { accepted: [], pending: new Map<string, number>() };
    const cutoff = now - 86_400_000;
    bucket.accepted = bucket.accepted.filter((value) => value > cutoff);
    for (const [id, value] of bucket.pending) if (value <= cutoff) bucket.pending.delete(id);
    const all = [...bucket.accepted, ...bucket.pending.values()].sort((a, b) => a - b);
    for (const [window, limit] of [[900_000, ADMIN_OTP_IP_LIMIT_15_MINUTES], [86_400_000, ADMIN_OTP_IP_LIMIT_24_HOURS]] as const) {
      const recent = all.filter((value) => now - value < window);
      if (recent.length >= limit && recent[0] !== undefined) {
        throw new AuthenticationError(429, 'AUTH_RATE_LIMITED', ADMIN_OTP_RATE_LIMITED_MESSAGE, Math.max(1, Math.ceil((recent[0] + window - now) / 1000)));
      }
    }
    const id = randomUUID();
    bucket.pending.set(id, now);
    this.buckets.set(key, bucket);
    return { key, id };
  }

  commit(reservation: AdminOtpIpReservation, now = Date.now()): void {
    const bucket = this.buckets.get(reservation.key);
    if (bucket !== undefined && bucket.pending.delete(reservation.id)) bucket.accepted.push(now);
  }
  release(reservation: AdminOtpIpReservation): void { this.buckets.get(reservation.key)?.pending.delete(reservation.id); }
  resetForTests(): void { this.buckets.clear(); }
}
