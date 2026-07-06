/**
 * Sign in and wait until Supabase SSR has flushed session cookies via onAuthStateChange.
 */
export async function signInAndPersistCookies(supabase, credentials) {
  const TIMEOUT_MS = 15000;

  return new Promise((resolve, reject) => {
    let finished = false;
    let subscription;

    const finish = (fn, value) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      subscription?.unsubscribe();
      fn(value);
    };

    const timer = setTimeout(() => {
      finish(reject, new Error('Login timed out. Check your connection and Supabase URL in .env.local'));
    }, TIMEOUT_MS);

    ({ data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN') {
        finish(resolve, { success: true });
      }
    }));

    supabase.auth.signInWithPassword(credentials).then(({ data, error }) => {
      if (finished) return;

      if (error) {
        finish(reject, error);
        return;
      }

      if (!data.session) {
        finish(reject, new Error('EMAIL_NOT_CONFIRMED'));
        return;
      }

      // Fallback: session exists but SIGNED_IN event already fired
      setTimeout(() => {
        if (!finished && data.session) {
          finish(resolve, { success: true });
        }
      }, 300);
    });
  });
}
