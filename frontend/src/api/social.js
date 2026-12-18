import { request } from './client.js';

const g = (id, p = '') => `/groups/${id}${p}`;

export const duasApi = {
  list: (id) => request(g(id, '/duas')),
  add: (id, text) => request(g(id, '/duas'), { method: 'POST', body: { text } }),
  amen: (id, duaId) => request(g(id, `/duas/${duaId}/amen`), { method: 'POST' }),
  remove: (id, duaId) => request(g(id, `/duas/${duaId}`), { method: 'DELETE' }),
};

export const cheerApi = {
  send: (id, userId, emoji) => request(g(id, `/members/${userId}/encourage`), { method: 'POST', body: { emoji } }),
  mine: (id) => request(g(id, '/encouragements')),
};

export const buddyApi = {
  get: (id) => request(g(id, '/buddy')),
  request: (id, userId) => request(g(id, `/buddy/${userId}`), { method: 'POST' }),
  accept: (id, userId) => request(g(id, `/buddy/${userId}/accept`), { method: 'POST' }),
  remove: (id, userId) => request(g(id, `/buddy/${userId}`), { method: 'DELETE' }),
};

export const messagesApi = {
  inbox: (id) => request(g(id, '/messages')),
  thread: (id, userId) => request(g(id, `/messages/${userId}`)),
  send: (id, userId, text) => request(g(id, `/messages/${userId}`), { method: 'POST', body: { text } }),
};

export const challengesApi = {
  today: (id) => request(g(id, '/challenges')),
  save: (id, body) => request(g(id, '/challenges'), { method: 'PUT', body }),
  quran: (id) => request(g(id, '/quran')),
  setQuran: (id, done) => request(g(id, '/quran'), { method: 'PUT', body: { done } }),
  adhkar: (id) => request(g(id, '/adhkar')),
  setAdhkar: (id, body) => request(g(id, '/adhkar'), { method: 'PUT', body }),
};
