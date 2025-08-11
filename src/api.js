// Centralized API helper to avoid hardcoded localhost URLs
// Priority order:
// 1) REACT_APP_API_URL env var (e.g., https://api.example.com)
// 2) Empty string to use same-origin or CRA dev proxy

export function getApiBaseUrl() {
  const envUrl = process.env.REACT_APP_API_URL;
  if (envUrl && typeof envUrl === 'string' && envUrl.trim().length > 0) {
    return envUrl.replace(/\/$/, '');
  }
  return '';
}

export async function apiFetch(path, options = {}) {
  const base = getApiBaseUrl();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${base}${normalizedPath}`;
  return fetch(url, options);
}


