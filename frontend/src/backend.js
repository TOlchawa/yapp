import { BACKEND_URL } from './config.js';

let authToken = null;

export function setAuthToken(token) {
  authToken = typeof token === 'string' && token ? token : null;
}

export function clearAuthToken() {
  authToken = null;
}

export function createAuthHeader() {
  return authToken ? { Authorization: `Bearer ${authToken}` } : {};
}

export async function backendFetch(path, options = {}) {
  const headers = { ...createAuthHeader(), ...(options.headers || {}) };
  const opts = { ...options, headers };
  const response = await fetch(`${BACKEND_URL}${path}`, opts);
  return response;
}

export function getItemById(id) {
  return backendFetch(`/item/${encodeURIComponent(id)}`);
}

export function getFriends(userId) {
  return backendFetch(`/friend?userId=${encodeURIComponent(userId)}`);
}
