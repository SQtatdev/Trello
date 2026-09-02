import api from '../utils/axios';

export const boardService = {
  getAll:  ()       => api.get('/boards'),
  getById: (id)     => api.get(`/boards/${id}`),
  create:  (data)   => api.post('/boards', data),
  remove:  (id)     => api.delete(`/boards/${id}`),
  updateCustomization: (id, data) => api.put(`/boards/${id}/customization`, data),
};