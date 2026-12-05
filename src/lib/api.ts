import { auth } from './firebase.ts';

async function getBearerHeader(): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) return {};
  const token = await user.getIdToken();
  return { Authorization: `Bearer ${token}` };
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { requireAuth?: boolean } = {}
): Promise<T> {
  const { requireAuth = false, headers = {}, ...rest } = options;
  const authHeaders = await getBearerHeader();

  if (requireAuth && !authHeaders.Authorization) {
    throw new Error('AUTH_REQUIRED');
  }

  const res = await fetch(path, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders,
      ...(headers as Record<string, string>),
    },
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.error) message = data.error;
    } catch {
      // ignore json parse error
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

export async function fetchAuthorizedBlobUrl(url: string): Promise<string> {
  const authHeaders = await getBearerHeader();
  const res = await fetch(url, { headers: authHeaders });
  if (!res.ok) {
    throw new Error('Unable to decrypt file from vault.');
  }
  const blob = await res.blob();
  return URL.createObjectURL(blob);
}
