const API_BASE = '/api';

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem('token');

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(error.detail || 'Request failed');
  }

  return response.json();
}

export const api = {
  // Auth
  register: (email: string, password: string) =>
    request<{ access_token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  login: (email: string, password: string) =>
    request<{ access_token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  getMe: () =>
    request<{ id: number; email: string; has_profile: boolean; profile_complete: boolean }>('/auth/me'),

  // Profile
  createProfile: (data: {
    display_name: string;
    age: number;
    gender: string;
    looking_for: string[];
    location: string;
    bio: string;
  }) =>
    request('/profile', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getProfile: () =>
    request('/profile'),

  updateProfile: (data: Record<string, unknown>) =>
    request('/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  // Discovery & Matching
  discover: () =>
    request('/discover'),

  matchAction: (targetUserId: number, interested: boolean) =>
    request('/discover/action', {
      method: 'POST',
      body: JSON.stringify({ target_user_id: targetUserId, interested }),
    }),

  getMatches: () =>
    request('/matches'),

  // Messaging
  sendMessage: (recipientId: number, content: string) =>
    request('/messages', {
      method: 'POST',
      body: JSON.stringify({ recipient_id: recipientId, content }),
    }),

  getConversation: (userId: number) =>
    request(`/messages/${userId}`),

  getConversations: () =>
    request('/conversations'),
};
