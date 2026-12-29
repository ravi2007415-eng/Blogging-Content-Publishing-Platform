import axiosInstance from './axiosConfig';

export const newsApi = {
  getAllNews: async (category, subCategory, sort) => {
    const params = {};
    if (category) params.category = category;
    if (subCategory) params.subCategory = subCategory;
    if (sort) params.sort = sort;

    const response = await axiosInstance.get('/news', { params });
    return Array.isArray(response.data) ? response.data : [];
  },

  getLatestNews: async (limit = 10) => {
    const response = await axiosInstance.get('/news/latest', { params: { limit } });
    return Array.isArray(response.data) ? response.data : [];
  },

  getBreakingNews: async () => {
    const response = await axiosInstance.get('/news/breaking');
    return Array.isArray(response.data) ? response.data : [];
  },

  getTrendingNews: async () => {
    const response = await axiosInstance.get('/news/trending');
    return Array.isArray(response.data) ? response.data : [];
  },

  getTopStories: async () => {
    const response = await axiosInstance.get('/news/top-stories');
    return Array.isArray(response.data) ? response.data : [];
  },

  getNewsByIdOrSlug: async (idOrSlug) => {
    const response = await axiosInstance.get(`/news/${idOrSlug}`);
    return response.data;
  },

  searchNews: async (query) => {
    const response = await axiosInstance.get('/news/search', { params: { q: query } });
    return Array.isArray(response.data) ? response.data : [];
  },

  // Aliases kept for readability in admin/editor views
  createNews: async (newsData) => {
    const response = await axiosInstance.post('/news', newsData);
    return response.data;
  },
  updateNews: async (id, newsData) => {
    const response = await axiosInstance.put(`/news/${id}`, newsData);
    return response.data;
  },
  deleteNews: async (id) => {
    const response = await axiosInstance.delete(`/news/${id}`);
    return response.data;
  },
};
