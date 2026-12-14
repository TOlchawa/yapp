import { vi } from 'vitest';
import {
  backendFetch,
  clearAuthToken,
  createAuthHeader,
  setAuthToken,
} from './backend.js';
import { BACKEND_URL } from './config.js';

describe('backend authentication', () => {
  afterEach(() => {
    clearAuthToken();
    vi.restoreAllMocks();
  });

  it('adds a bearer token only after authentication', async () => {
    global.fetch = vi.fn(() => Promise.resolve({ ok: true }));
    setAuthToken('test-jwt');
    await backendFetch('/test');
    expect(global.fetch).toHaveBeenCalledWith(
      `${BACKEND_URL}/test`,
      expect.objectContaining({
        headers: { Authorization: 'Bearer test-jwt' },
      })
    );
  });

  it('does not create an authorization header without a token', () => {
    expect(createAuthHeader()).toEqual({});
  });

  it('clears the token on logout', () => {
    setAuthToken('test-jwt');
    clearAuthToken();
    expect(createAuthHeader()).toEqual({});
  });
});
