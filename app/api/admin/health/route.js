import { NextResponse } from 'next/server';
import { verifySuperAdminApi } from '../../../../lib/adminCheck';
import { measureDatabaseHealth } from '../../../../lib/admin-health';

export async function GET() {
  const auth = await verifySuperAdminApi();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const health = await measureDatabaseHealth(auth.supabase);

  return NextResponse.json(health);
}
