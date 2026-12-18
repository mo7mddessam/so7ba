import { request } from './client.js';

const g = (id, p = '') => `/groups/${id}${p}`;

export const groupsApi = {
  list: () => request('/groups'),
  details: (id) => request(g(id)),
  create: (body) => request('/groups', { method: 'POST', body }),
  join: (invite_code) => request('/groups/join', { method: 'POST', body: { invite_code } }),
  preview: (invite_code) => request('/groups/preview', { query: { invite_code } }),
  update: (id, body) => request(g(id), { method: 'PATCH', body }),
  remove: (id) => request(g(id), { method: 'DELETE' }),
  leave: (id) => request(g(id, '/leave'), { method: 'POST' }),

  members: (id) => request(g(id, '/members')),
  kick: (id, userId) => request(g(id, `/members/${userId}`), { method: 'DELETE' }),
  setRole: (id, userId, role) => request(g(id, `/members/${userId}/role`), { method: 'PATCH', body: { role } }),
  transfer: (id, userId) => request(g(id, `/members/${userId}/transfer-ownership`), { method: 'POST' }),

  requests: (id) => request(g(id, '/requests')),
  approve: (id, reqId) => request(g(id, `/requests/${reqId}/approve`), { method: 'POST' }),
  reject: (id, reqId) => request(g(id, `/requests/${reqId}/reject`), { method: 'POST' }),

  penaltySettings: (id, body) => request(g(id, '/penalty-settings'), { method: 'PATCH', body }),
  penalties: (id) => request(g(id, '/penalties')),
  penaltyDone: (id, pid) => request(g(id, `/penalties/${pid}/done`), { method: 'POST' }),
  penaltyExcuse: (id, pid, excuse) => request(g(id, `/penalties/${pid}/excuse`), { method: 'POST', body: { excuse } }),
  penaltyReview: (id, pid, accept) => request(g(id, `/penalties/${pid}/review`), { method: 'POST', body: { accept } }),

  garden: (id) => request(g(id, '/garden')),

  startVacation: (id, days) => request(g(id, '/vacation'), { method: 'POST', body: { days } }),
  endVacation: (id) => request(g(id, '/vacation'), { method: 'DELETE' }),
  cancelVacation: (id, userId) => request(g(id, `/members/${userId}/vacation`), { method: 'DELETE' }),
  vacationSettings: (id, max_vacation_days) => request(g(id, '/vacation-settings'), { method: 'PATCH', body: { max_vacation_days } }),

  results: (id, month) => request(g(id, '/results'), { query: { month } }),
  setPrize: (id, prize) => request(g(id, '/prize'), { method: 'PUT', body: { prize } }),

  image: (id) => request(g(id, '/image')),
  uploadImage: (id, file) => {
    const form = new FormData();
    form.append('image', file);
    return request(g(id, '/image'), { method: 'PUT', form });
  },
};

export const leaderboardApi = {
  groups: () => request('/leaderboard/groups'),
  members: (id) => request(`/leaderboard/groups/${id}`),
};
