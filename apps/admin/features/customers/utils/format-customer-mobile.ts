export function formatCustomerMobile(mobile: string): string {
  return mobile.replace(/^\+98(?=9\d{9}$)/u, '0');
}
