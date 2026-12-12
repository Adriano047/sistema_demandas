const STORAGE_KEYS = {
  token: 'nexoops_auth_token',
  user: 'nexoops_auth_user',
};

export function encodeBasicAuth(email, senha) {
  const raw = `${email}:${senha}`;
  const bytes = new TextEncoder().encode(raw);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function safeParse(raw) {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function getStoredAuth() {
  const localToken = localStorage.getItem(STORAGE_KEYS.token);
  const localUser = localStorage.getItem(STORAGE_KEYS.user);
  if (localToken) {
    return {
      token: localToken,
      user: safeParse(localUser),
      persistent: true,
    };
  }

  const sessionToken = sessionStorage.getItem(STORAGE_KEYS.token);
  const sessionUser = sessionStorage.getItem(STORAGE_KEYS.user);
  if (sessionToken) {
    return {
      token: sessionToken,
      user: safeParse(sessionUser),
      persistent: false,
    };
  }

  return { token: null, user: null, persistent: false };
}

export function saveStoredAuth({ token, user, persistent = false }) {
  clearStoredAuth();
  const target = persistent ? localStorage : sessionStorage;
  target.setItem(STORAGE_KEYS.token, token);
  if (user) {
    target.setItem(STORAGE_KEYS.user, JSON.stringify(user));
  }
}

export function updateStoredUser(user) {
  if (localStorage.getItem(STORAGE_KEYS.token)) {
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
  } else if (sessionStorage.getItem(STORAGE_KEYS.token)) {
    sessionStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
  }
}

export function clearStoredAuth() {
  localStorage.removeItem(STORAGE_KEYS.token);
  localStorage.removeItem(STORAGE_KEYS.user);
  sessionStorage.removeItem(STORAGE_KEYS.token);
  sessionStorage.removeItem(STORAGE_KEYS.user);
}

let unauthorizedHandler = null;
export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
}

export async function apiFetch(path, options = {}) {
  const { method = 'GET', body, token: explicitToken, skipAuthRedirect = false } = options;
  const { token: storedToken } = getStoredAuth();
  const authToken = explicitToken ?? storedToken;

  const headers = {};
  if (body !== undefined && body !== null) {
    headers['Content-Type'] = 'application/json';
  }
  if (authToken) {
    headers.Authorization = `Basic ${authToken}`;
  }

  const normalizedPath = path.startsWith('/api')
    ? path
    : `/api${path.startsWith('/') ? path : `/${path}`}`;

  const response = await fetch(normalizedPath, {
    method,
    headers,
    body: body !== undefined && body !== null ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  let payload = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = { message: text };
    }
  }

  if (response.status === 401 && !skipAuthRedirect) {
    clearStoredAuth();
    if (typeof unauthorizedHandler === 'function') {
      unauthorizedHandler();
    } else if (window.location.pathname !== '/login') {
      window.location.assign('/login');
    }
  }

  if (!response.ok) {
    const error = new Error(
      payload?.message ||
        (response.status === 401
          ? 'Não autenticado ou credenciais inválidas.'
          : response.status === 403
            ? 'Você não tem permissão para realizar esta ação.'
            : `Erro na requisição (${response.status}).`)
    );
    error.status = response.status;
    error.errorCode = payload?.error || null;
    error.details = payload?.details && typeof payload.details === 'object' ? payload.details : null;
    error.payload = payload;
    throw error;
  }

  return payload;
}
