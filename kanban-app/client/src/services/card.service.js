import api from '../utils/axios';

export const cardService = {
  create: (data)     => api.post('/cards', data),
  update: (id, data) => api.put(`/cards/${id}`, data),
  remove: (id)       => api.delete(`/cards/${id}`),
};