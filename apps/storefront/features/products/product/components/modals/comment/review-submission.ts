export interface ActiveReviewRequest<Response> {
  current: Promise<Response> | null;
}

interface ReviewSubmissionOptions<Response> {
  readonly comment: string;
  readonly submitReview: (comment: string) => Promise<Response>;
  readonly onSuccess: () => void;
  readonly onFailure: () => void;
}

// درخواست هم‌زمان را به همان Promise فعال متصل می‌کند تا فقط یک ثبت به Backend ارسال شود.
export function submitReviewSingleFlight<Response>(
  activeRequest: ActiveReviewRequest<Response>,
  submit: () => Promise<Response>,
): Promise<Response> {
  if (activeRequest.current) return activeRequest.current;

  const request = submit().finally(() => {
    if (activeRequest.current === request) activeRequest.current = null;
  });
  activeRequest.current = request;
  return request;
}

// فرم را فقط پس از موفقیت پاک و بسته می‌کند و در شکست، متن کاربر را برای اصلاح نگه می‌دارد.
export async function completeReviewSubmission<Response>({
  comment,
  submitReview,
  onSuccess,
  onFailure,
}: ReviewSubmissionOptions<Response>): Promise<void> {
  try {
    await submitReview(comment);
    onSuccess();
  } catch {
    onFailure();
  }
}
