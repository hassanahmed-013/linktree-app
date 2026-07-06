'use client';

import { useState } from 'react';

export default function SignOutButton({ className, children = 'Sign out' }) {
  const [loading, setLoading] = useState(false);

  const handleSignOut = () => {
    if (loading) return;
    setLoading(true);
    // Server route clears httpOnly auth cookies, then redirects home
    window.location.href = '/api/auth/signout';
  };

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={loading}
      className={className}
    >
      {loading ? 'Signing out...' : children}
    </button>
  );
}
