package com.blog.platform.repository;

import com.blog.platform.model.entity.Comment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findByBlogIdOrderByCreatedAtDesc(Long blogId);
    Long countByBlogId(Long blogId);
    void deleteByBlogId(Long blogId);
    void deleteByUserId(Long userId);
}
