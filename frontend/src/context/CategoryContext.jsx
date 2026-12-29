import React, { createContext, useState, useEffect, useCallback } from 'react';
import { INITIAL_TAXONOMY } from '../mockData';
import { categoryApi } from '../api/categoryApi';

export const CategoryContext = createContext();

const iconBySlug = INITIAL_TAXONOMY.reduce((acc, cat) => {
  acc[cat.slug] = cat.icon || 'Grid';
  return acc;
}, {});

const decorateCategory = (cat) => ({
  id: cat.id ?? cat.slug,
  name: cat.name,
  slug: cat.slug,
  description: cat.description || '',
  icon: cat.icon || iconBySlug[cat.slug] || 'Grid',
  subCategories: (cat.subCategories || []).map((sub) => ({
    id: sub.id,
    name: sub.name,
    slug: sub.slug,
    description: sub.description || '',
  })),
});

export const CategoryProvider = ({ children }) => {
  // Built-in taxonomy is used as an immediate fallback until the backend responds.
  const [categories, setCategories] = useState(() => INITIAL_TAXONOMY.map(decorateCategory));
  const [loadingCategories, setLoadingCategories] = useState(true);

  const refreshCategories = useCallback(async () => {
    try {
      const data = await categoryApi.getCategories();
      if (Array.isArray(data) && data.length > 0) {
        setCategories(data.map(decorateCategory));
      } else {
        setCategories([]);
      }
    } catch (err) {
      console.warn('Unable to load categories from API, using built-in taxonomy:', err?.message);
      setCategories(INITIAL_TAXONOMY.map(decorateCategory));
    } finally {
      setLoadingCategories(false);
    }
  }, []);

  useEffect(() => {
    refreshCategories();
  }, [refreshCategories]);

  // Add a new Main Category (persists via backend API; ADMIN only)
  const addCategory = async (categoryData) => {
    const created = await categoryApi.createCategory({
      name: categoryData.name.trim(),
      description: categoryData.description || '',
    });
    const decorated = decorateCategory(created);
    setCategories((prev) => [
      ...prev.filter((c) => String(c.id) !== String(decorated.id) && c.slug !== decorated.slug),
      decorated,
    ]);
    return decorated;
  };

  // Add a new Sub-Category to a Main Category (persists via backend API; ADMIN only)
  const addSubCategory = async (parentCategoryId, subData) => {
    const parent = categories.find(
      (cat) =>
        String(cat.id) === String(parentCategoryId) ||
        cat.slug === parentCategoryId ||
        cat.name.toLowerCase() === String(parentCategoryId).toLowerCase()
    );
    if (!parent) {
      throw new Error('Parent category not found');
    }
    const created = await categoryApi.addSubCategory(parent.id, {
      name: subData.name.trim(),
      description: subData.description || '',
    });
    const sub = {
      id: created.id,
      name: created.name,
      slug: created.slug,
      description: created.description || '',
    };
    setCategories((prev) =>
      prev.map((cat) =>
        String(cat.id) === String(parent.id)
          ? {
              ...cat,
              subCategories: [...(cat.subCategories || []).filter((s) => String(s.id) !== String(sub.id)), sub],
            }
          : cat
      )
    );
    return sub;
  };

  // Delete a Main Category (persists via backend API; ADMIN only)
  const deleteCategory = async (categoryId) => {
    const target = categories.find(
      (c) => String(c.id) === String(categoryId) || c.slug === categoryId
    );
    await categoryApi.deleteCategory(target ? target.id : categoryId);
    setCategories((prev) =>
      prev.filter(
        (c) =>
          String(c.id) !== String(target ? target.id : categoryId) &&
          c.slug !== categoryId
      )
    );
  };

  // Delete a Sub-Category (persists via backend API; ADMIN only)
  const deleteSubCategory = async (parentCategoryId, subId) => {
    await categoryApi.deleteSubCategory(subId);
    setCategories((prev) =>
      prev.map((cat) => {
        if (String(cat.id) === String(parentCategoryId) || cat.slug === parentCategoryId) {
          return {
            ...cat,
            subCategories: (cat.subCategories || []).filter(
              (sub) => String(sub.id) !== String(subId) && sub.slug !== subId
            ),
          };
        }
        return cat;
      })
    );
  };

  // Get a specific category by slug
  const getCategoryBySlug = (slug) => {
    return categories.find((c) => c.slug?.toLowerCase() === String(slug).toLowerCase());
  };

  return (
    <CategoryContext.Provider
      value={{
        categories,
        loadingCategories,
        refreshCategories,
        addCategory,
        addSubCategory,
        deleteCategory,
        deleteSubCategory,
        getCategoryBySlug,
      }}
    >
      {children}
    </CategoryContext.Provider>
  );
};
