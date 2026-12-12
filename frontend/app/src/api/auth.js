import { apiFetch } from './client.js';

export function loginRequest({ email, senha }) {
  return apiFetch('/api/auth/login', {
    method: 'POST',
    body: { email, senha },
    skipAuthRedirect: true,
  });
}

export function fetchMe(token) {
  return apiFetch('/api/auth/me', {
    method: 'GET',
    token,
    skipAuthRedirect: true,
  });
}
