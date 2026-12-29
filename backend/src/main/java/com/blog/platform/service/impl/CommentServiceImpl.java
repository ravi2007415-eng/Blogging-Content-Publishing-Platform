package com.blog.platform.service.impl;

import com.blog.platform.dto.CommentRequest;
import com.blog.platform.dto.CommentResponse;
import com.blog.platform.exception.ResourceNotFoundException;
import com.blog.platform.exception.UnauthorizedException;
import com.blog.platform.model.entity.Blog;
import com.blog.platform.model.entity.Comment;
import com.blog.platform.model.entity.User;
import com.blog.platform.model.enums.Role;
import com.blog.platform.repository.BlogRepository;
import com.blog.platform.repository.CommentRepository;
import com.blog.platform.repository.UserRepository;
import com.blog.platform.service.CommentService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class CommentServiceImpl implements CommentService {

    private final CommentRepository commentRepository;
    private final BlogRepository blogRepository;
    private final UserRepository userRepository;

    public CommentServiceImpl(CommentRepository commentRepository, BlogRepository blogRepository, UserRepository userRepository) {
        this.commentRepository = commentRepository;
        this.blogRepository = blogRepository;
        this.userRepository = userRepository;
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
}
