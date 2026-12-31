package com.blog.platform.service.impl;

import com.blog.platform.dto.BlogResponse;
import com.blog.platform.dto.UserResponse;
import com.blog.platform.exception.ResourceNotFoundException;
import com.blog.platform.model.entity.Blog;
import com.blog.platform.model.entity.Like;
import com.blog.platform.model.entity.User;
import com.blog.platform.repository.BlogRepository;
import com.blog.platform.repository.CommentRepository;
import com.blog.platform.repository.LikeRepository;
import com.blog.platform.repository.UserRepository;
import com.blog.platform.service.LikeService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class LikeServiceImpl implements LikeService {

    private final LikeRepository likeRepository;
    private final BlogRepository blogRepository;
    private final UserRepository userRepository;
    private final CommentRepository commentRepository;

    public LikeServiceImpl(LikeRepository likeRepository, BlogRepository blogRepository, UserRepository userRepository, CommentRepository commentRepository) {
        this.likeRepository = likeRepository;
        this.blogRepository = blogRepository;
        this.userRepository = userRepository;
        this.commentRepository = commentRepository;
    }

    @Override
    @Transactional
    public boolean toggleLike(Long blogId, String currentUsername) {
        Blog blog = blogRepository.findById(blogId)
                .orElseThrow(() -> new ResourceNotFoundException("Blog not found with ID: " + blogId));

        User user = userRepository.findByUsername(currentUsername)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + currentUsername));

        Optional<Like> existing = likeRepository.findByBlogIdAndUserId(blogId, user.getId());
        if (existing.isPresent()) {
            likeRepository.delete(existing.get());
            return false;
        } else {
            likeRepository.save(new Like(blog, user));
            return true;
        }
    }

    @Override
    public Long getLikeCount(Long blogId) {
        return likeRepository.countByBlogId(blogId);
    }

    @Override
    public boolean isLikedByUser(Long blogId, String currentUsername) {
        User user = userRepository.findByUsername(currentUsername).orElse(null);
        if (user == null) return false;
        return likeRepository.existsByBlogIdAndUserId(blogId, user.getId());
    }

    @Override
    @Transactional(readOnly = true)
    public List<BlogResponse> getLikedBlogsByUser(String currentUsername) {
        User user = userRepository.findByUsername(currentUsername)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + currentUsername));

        Map<Long, BlogResponse> unique = new LinkedHashMap<>();
        for (Like like : likeRepository.findByUserIdOrderByCreatedAtDesc(user.getId())) {
            Blog blog = like.getBlog();
            if (blog == null || blog.getId() == null) continue;
            unique.putIfAbsent(blog.getId(), mapToBlogResponse(blog));
        }
        return unique.values().stream().collect(Collectors.toList());
    }

    private BlogResponse mapToBlogResponse(Blog blog) {
        BlogResponse res = new BlogResponse();
        res.setId(blog.getId());
        res.setTitle(blog.getTitle());
        res.setSlug(blog.getSlug());
        res.setSummary(blog.getSummary());
        res.setContent(blog.getContent());
        res.setSubCategoryName(blog.getSubCategoryName());
        res.setCoverImageUrl(blog.getCoverImageUrl());
        res.setStatus(blog.getStatus());
        res.setViewsCount(blog.getViewsCount());
        res.setLikesCount(likeRepository.countByBlogId(blog.getId()));
        res.setCommentsCount(commentRepository.countByBlogId(blog.getId()));

        User author = blog.getAuthor();
        res.setAuthor(new UserResponse(
                author.getId(), author.getUsername(), author.getEmail(),
                author.getFullName(), author.getBio(), author.getAvatarUrl(),
                author.getRole(), author.getEnabled(), author.getCreatedAt()
        ));
        res.setCategory(blog.getCategory());
        res.setTags(blog.getTags());
        res.setCreatedAt(blog.getCreatedAt());
        res.setUpdatedAt(blog.getUpdatedAt());
        return res;
    }
}
