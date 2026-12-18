import { request } from './client.js';

export const usersApi = {
  me: () => request('/users/me'),
  update: (body) => request('/users/me', { method: 'PATCH', body }),
  remove: (password) => request('/users/me', { method: 'DELETE', body: { password } }),
  avatar: () => request('/users/me/avatar'),
  uploadAvatar: (file) => {
    const form = new FormData();
    form.append('image', file);
    return request('/users/me/avatar', { method: 'PUT', form });
  },
};

export const streakApi = {
  me: () => request('/streak/me'),
  shield: () => request('/streak/shield', { method: 'POST' }),
};

export const treeApi = {
  me: () => request('/trees/me'),
};

export const notificationsApi = {
  list: () => request('/notifications'),
  read: (id) => request(`/notifications/${id}/read`, { method: 'POST' }),
  readAll: () => request('/notifications/read-all', { method: 'POST' }),
};
