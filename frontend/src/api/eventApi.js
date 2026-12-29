import axiosInstance from './axiosConfig';

export const eventApi = {
  getEvents: async (params = {}) => {
    const res = await axiosInstance.get('/events', { params });
    return Array.isArray(res.data) ? res.data : [];
  },
  getEventById: async (id) => {
    const res = await axiosInstance.get(`/events/${id}`);
    return res.data;
  },
  createEvent: async (eventData) => {
    const res = await axiosInstance.post('/events', eventData);
    return res.data;
  },
  updateEvent: async (id, eventData) => {
    const res = await axiosInstance.put(`/events/${id}`, eventData);
    return res.data;
  },
  deleteEvent: async (id) => {
    const res = await axiosInstance.delete(`/events/${id}`);
    return res.data;
  },
};
