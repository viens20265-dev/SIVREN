export async function authRequest(details) {
  const response = await fetch('/api/auth', {
    method: 'POST',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(details)
  });
  if (!response.ok) {
    const result = await response.json().catch(() => null);
    throw new Error(result?.error || 'Sign-in is temporarily unavailable. Please try again.');
  }
}
