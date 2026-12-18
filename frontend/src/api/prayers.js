import { request } from './client.js';

export const prayersApi = {
  today: () => request('/prayers/today'),
  times: () => request('/prayers/times'),
  log: (body) => request('/prayers', { method: 'POST', body }),
  group: (groupId) => request(`/prayers/group/${groupId}`),
};

export const naflApi = {
  today: () => request('/nawafil/today'),
  log: (type) => request('/nawafil', { method: 'POST', body: { type } }),
  remove: (type) => request('/nawafil', { method: 'DELETE', body: { type } }),
};
