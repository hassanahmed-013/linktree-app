import { NextResponse } from 'next/server';

/** Return a safe JSON error without leaking stack traces or internal details. */
export function apiError(message = 'Internal Server Error', status = 500) {
  const safeMessage =
    status >= 500 ? 'Internal Server Error' : message || 'Bad Request';
  return NextResponse.json({ error: safeMessage }, { status });
}

export function rateLimitResponse(retryAfterMs) {
  const retryAfterSec = Math.ceil(retryAfterMs / 1000);
  return NextResponse.json(
    { error: 'Too many requests. Please try again later.' },
    {
      status: 429,
      headers: { 'Retry-After': String(retryAfterSec) },
    }
  );
}
