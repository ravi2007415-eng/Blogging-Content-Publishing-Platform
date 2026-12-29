import axiosInstance from './axiosConfig';

export const adminApi = {
  getStats: async () => {
    const res = await axiosInstance.get('/admin/stats');
    return res.data;
  },
  getUsers: async () => {
    const res = await axiosInstance.get('/admin/users');
    return Array.isArray(res.data) ? res.data : [];
  },
  updateUserRole: async (userId, role) => {
    const res = await axiosInstance.put(`/admin/users/${userId}/role`, null, {
      params: { role },
    });
    return res.data;
  },
  updateUserStatus: async (userId, enabled) => {
    const res = await axiosInstance.put(`/admin/users/${userId}/status`, null, {
      params: { enabled },
    });
    return res.data;
  },
  deleteUser: async (userId) => {
    const res = await axiosInstance.delete(`/admin/users/${userId}`);
    return res.data;
  },
  deleteBlog: async (blogId) => {
    const res = await axiosInstance.delete(`/admin/blogs/${blogId}`);
    return res.data;
  },
};
