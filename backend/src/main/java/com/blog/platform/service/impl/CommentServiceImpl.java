package com.blog.platform.service.impl;

import com.blog.platform.dto.BlogResponse;
import com.blog.platform.dto.CommentRequest;
import com.blog.platform.dto.CommentResponse;
import com.blog.platform.dto.UserResponse;
import com.blog.platform.exception.ResourceNotFoundException;
import com.blog.platform.exception.UnauthorizedException;
import com.blog.platform.model.entity.Blog;
import com.blog.platform.model.entity.Comment;
import com.blog.platform.model.entity.User;
import com.blog.platform.model.enums.Role;
import com.blog.platform.repository.BlogRepository;
import com.blog.platform.repository.CommentRepository;
import com.blog.platform.repository.LikeRepository;
import com.blog.platform.repository.UserRepository;
import com.blog.platform.service.CommentService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Transactional
public class CommentServiceImpl implements CommentService {

    private final CommentRepository commentRepository;
    private final BlogRepository blogRepository;
    private final UserRepository userRepository;
    private final LikeRepository likeRepository;

    public CommentServiceImpl(CommentRepository commentRepository, BlogRepository blogRepository, UserRepository userRepository, LikeRepository likeRepository) {
        this.commentRepository = commentRepository;
        this.blogRepository = blogRepository;
        this.userRepository = userRepository;
        this.likeRepository = likeRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<CommentResponse> getCommentsByBlogId(Long blogId) {
        if (!blogRepository.existsById(blogId)) {
            throw new ResourceNotFoundException("Blog not found with ID: " + blogId);
        }
        return commentRepository.findByBlogIdOrderByCreatedAtDesc(blogId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public CommentResponse addComment(Long blogId, CommentRequest request, String currentUsername) {
        Blog blog = blogRepository.findById(blogId)
                .orElseThrow(() -> new ResourceNotFoundException("Blog not found with ID: " + blogId));

        User user = userRepository.findByUsername(currentUsername)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + currentUsername));

        Comment comment = new Comment(null, request.getContent().trim(), blog, user);
        Comment saved = commentRepository.save(comment);
        return mapToResponse(saved);
    }

    @Override
    public void deleteComment(Long commentId, String currentUsername) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new ResourceNotFoundException("Comment not found with ID: " + commentId));

        User currentUser = userRepository.findByUsername(currentUsername)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + currentUsername));

        if (!comment.getUser().getId().equals(currentUser.getId()) && !currentUser.getRole().equals(Role.ROLE_ADMIN)) {
            throw new UnauthorizedException("You are not authorized to delete this comment");
        }

        commentRepository.delete(comment);
    }

    @Override
    @Transactional(readOnly = true)
    public List<BlogResponse> getCommentedBlogsByUser(String currentUsername) {
        User user = userRepository.findByUsername(currentUsername)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + currentUsername));

        Map<Long, BlogResponse> unique = new LinkedHashMap<>();
        for (Comment comment : commentRepository.findByUserIdOrderByCreatedAtDesc(user.getId())) {
            Blog blog = comment.getBlog();
            if (blog == null || blog.getId() == null) continue;
            unique.putIfAbsent(blog.getId(), mapToBlogResponse(blog));
        }
        return unique.values().stream().collect(Collectors.toList());
    }

    private CommentResponse mapToResponse(Comment comment) {
        User author = comment.getUser();
        Blog blog = comment.getBlog();
        String authorName = author != null
                ? (author.getFullName() != null && !author.getFullName().isBlank()
                    ? author.getFullName() : author.getUsername())
                : "Unknown";
        return new CommentResponse(
                comment.getId(),
                comment.getContent(),
                author != null ? author.getId() : null,
                authorName,
                author != null ? author.getUsername() : null,
                author != null ? author.getAvatarUrl() : null,
                blog != null ? blog.getId() : null,
                comment.getCreatedAt()
        );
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
