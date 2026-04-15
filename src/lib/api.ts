function getToken(): string {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem('it_token') || '';
}

async function req<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
  return data as T;
}

export const api = {
  auth: {
    register: (body: Record<string, string>) =>
      req<{ token: string; user: any }>('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
    login: (email: string, password: string) =>
      req<{ token: string; user: any }>('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
    me: () => req<{ user: any }>('/api/auth/me'),
    updateProfile: (body: Record<string, string>) =>
      req<{ user: any }>('/api/auth/profile', { method: 'PUT', body: JSON.stringify(body) }),
  },
  weeks: {
    getAll: () => req<{ weeks: any[] }>('/api/weeks'),
    get: (n: number) => req<{ week: any }>(`/api/weeks/${n}`),
    save: (n: number, data: any) =>
      req<{ week: any }>(`/api/weeks/${n}`, { method: 'PUT', body: JSON.stringify(data) }),
    analytics: () => req<any>('/api/weeks/analytics'),
  },
  docs: {
    getReport: () => req<{ report: any }>('/api/docs/report'),
    saveReport: (data: any) =>
      req<{ report: any }>('/api/docs/report', { method: 'PUT', body: JSON.stringify(data) }),
    getPlan: () => req<{ plan: any }>('/api/docs/plan'),
    savePlan: (data: any) =>
      req<{ plan: any }>('/api/docs/plan', { method: 'PUT', body: JSON.stringify(data) }),
  },
};
