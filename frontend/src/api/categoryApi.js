import axiosInstance from './axiosConfig';

export const categoryApi = {
  getCategories: async () => {
    const res = await axiosInstance.get('/categories');
    return Array.isArray(res.data) ? res.data : [];
  },
  getCategoryBySlug: async (slug) => {
    const res = await axiosInstance.get(`/categories/slug/${slug}`);
    return res.data;
  },
  createCategory: async (categoryData) => {
    const res = await axiosInstance.post('/categories', categoryData);
    return res.data;
  },
  updateCategory: async (id, categoryData) => {
    const res = await axiosInstance.put(`/categories/${id}`, categoryData);
    return res.data;
  },
  deleteCategory: async (id) => {
    const res = await axiosInstance.delete(`/categories/${id}`);
    return res.data;
  },
  addSubCategory: async (categoryId, subCategoryData) => {
    const res = await axiosInstance.post(`/categories/${categoryId}/subcategories`, subCategoryData);
    return res.data;
  },
  deleteSubCategory: async (subCategoryId) => {
    const res = await axiosInstance.delete(`/categories/subcategories/${subCategoryId}`);
    return res.data;
  },
};
