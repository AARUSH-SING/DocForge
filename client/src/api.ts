const API_BASE = '/api';

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface DocumentSummary {
  id: string;
  title: string;
  updatedAt: string;
  createdAt: string;
  access: 'owner' | 'shared';
  owner: User;
}

export interface Document extends DocumentSummary {
  content: string;
  shares?: Array<{ id: string; user: User }>;
}

function getToken(): string | null {
  return localStorage.getItem('token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (!res.ok) {
    const data = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(data.error || `HTTP ${res.status}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  login: (email: string, password: string) =>
    request<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  getUsers: () => request<User[]>('/auth/users'),

  listDocuments: () =>
    request<{ owned: DocumentSummary[]; shared: DocumentSummary[] }>('/documents'),

  getDocument: (id: string) => request<Document>(`/documents/${id}`),

  createDocument: (title: string, content = '') =>
    request<Document>('/documents', {
      method: 'POST',
      body: JSON.stringify({ title, content }),
    }),

  updateDocument: (id: string, data: { title?: string; content?: string }) =>
    request<Document>(`/documents/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteDocument: (id: string) =>
    request<void>(`/documents/${id}`, { method: 'DELETE' }),

  shareDocument: (id: string, userId: string) =>
    request<{ id: string; user: User }>(`/documents/${id}/share`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    }),

  unshareDocument: (id: string, userId: string) =>
    request<void>(`/documents/${id}/share/${userId}`, { method: 'DELETE' }),

  uploadFile: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return request<Document>('/upload', { method: 'POST', body: form });
  },
};
