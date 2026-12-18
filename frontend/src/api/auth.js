import { request } from './client.js';

export const authApi = {
  register: (body) => request('/auth/register', { method: 'POST', body, auth: false }),
  login: (body) => request('/auth/login', { method: 'POST', body, auth: false }),
  google: (idToken) => request('/auth/google', { method: 'POST', body: { idToken }, auth: false }),
  verifyEmail: (body) => request('/auth/verify-email', { method: 'POST', body, auth: false }),
  resendCode: (email) => request('/auth/resend-code', { method: 'POST', body: { email }, auth: false }),
  forgotPassword: (email) => request('/auth/forgot-password', { method: 'POST', body: { email }, auth: false }),
  resetPassword: (body) => request('/auth/reset-password', { method: 'POST', body, auth: false }),
};
