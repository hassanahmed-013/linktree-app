import { NextResponse } from 'next/server';

/**
 * Parse JSON body and validate with a Zod schema.
 * Returns { data } on success or { error: NextResponse } on failure.
 */
export async function parseJsonBody(request, schema) {
  let body;
  try {
    body = await request.json();
  } catch {
    return {
      error: NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 }),
    };
  }

  const result = schema.safeParse(body);
  if (!result.success) {
    const fieldErrors = result.error.flatten().fieldErrors;
    const firstMessage =
      Object.values(fieldErrors).flat().find(Boolean) || 'Validation failed';
    return {
      error: NextResponse.json(
        { error: firstMessage, details: fieldErrors },
        { status: 400 }
      ),
    };
  }

  return { data: result.data };
}

/** Validate URL search params with a Zod object schema. */
export function parseSearchParams(url, schema) {
  const params = Object.fromEntries(url.searchParams.entries());
  const result = schema.safeParse(params);

  if (!result.success) {
    const fieldErrors = result.error.flatten().fieldErrors;
    const firstMessage =
      Object.values(fieldErrors).flat().find(Boolean) || 'Validation failed';
    return {
      error: NextResponse.json(
        { error: firstMessage, details: fieldErrors },
        { status: 400 }
      ),
    };
  }

  return { data: result.data };
}
