/**
 * Measure Supabase database reachability and round-trip latency.
 */
export async function measureDatabaseHealth(supabase) {
  const start = performance.now();
  const { error } = await supabase
    .from('profiles')
    .select('id', { count: 'exact', head: true });

  const latencyMs = Math.round(performance.now() - start);

  return {
    ok: !error,
    latencyMs,
    checkedAt: new Date().toISOString(),
    error: error?.message || null,
  };
}
