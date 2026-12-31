'use client';

import { useState } from 'react';
import { authRequest } from '../auth-request';

export function SignOut() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function signOut() {
    setBusy(true);
    setError('');
    try {
      await authRequest({ action: 'sign-out' });
      window.location.replace('/');
    } catch (error) {
      setError(error.message);
      setBusy(false);
    }
  }

  return <>
    {error && <p className="status" role="alert">{error}</p>}
    <button className="primary" type="button" onClick={signOut} disabled={busy}>
      {busy ? 'Signing out…' : 'Sign out'}
    </button>
  </>;
}
