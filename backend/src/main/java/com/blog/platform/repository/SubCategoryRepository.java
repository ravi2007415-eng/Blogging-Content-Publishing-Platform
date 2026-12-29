package com.blog.platform.repository;

import com.blog.platform.model.entity.SubCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SubCategoryRepository extends JpaRepository<SubCategory, Long> {
    List<SubCategory> findByCategoryIdOrderByNameAsc(Long categoryId);
    boolean existsByCategoryIdAndSlug(Long categoryId, String slug);
    boolean existsByCategoryIdAndNameIgnoreCase(Long categoryId, String name);
    Optional<SubCategory> findByIdAndCategoryId(Long id, Long categoryId);
}
