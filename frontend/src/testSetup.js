import { afterEach } from 'vitest';
import { clearAuthToken } from './backend.js';

afterEach(() => {
  clearAuthToken();
});
