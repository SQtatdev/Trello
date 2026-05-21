import api from '../utils/axios';

export const listService = {
  create: (data)   => api.post('/lists', data),
  update: (id, data) => api.put(`/lists/${id}`, data),
  remove: (id)     => api.delete(`/lists/${id}`),
};