package com.blog.platform.service.impl;

import com.blog.platform.dto.UserResponse;
import com.blog.platform.exception.ResourceNotFoundException;
import com.blog.platform.model.entity.Blog;
import com.blog.platform.model.entity.User;
import com.blog.platform.model.enums.Role;
import com.blog.platform.repository.*;
import com.blog.platform.service.AdminService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Transactional
public class AdminServiceImpl implements AdminService {

    private final UserRepository userRepository;
    private final BlogRepository blogRepository;
    private final CommentRepository commentRepository;
    private final LikeRepository likeRepository;
    private final BookmarkRepository bookmarkRepository;
    private final CategoryRepository categoryRepository;
    private final EventRepository eventRepository;
    private final NewsRepository newsRepository;

    public AdminServiceImpl(UserRepository userRepository, BlogRepository blogRepository,
                            CommentRepository commentRepository, LikeRepository likeRepository,
                            BookmarkRepository bookmarkRepository, CategoryRepository categoryRepository,
                            EventRepository eventRepository, NewsRepository newsRepository) {
        this.userRepository = userRepository;
        this.blogRepository = blogRepository;
        this.commentRepository = commentRepository;
        this.likeRepository = likeRepository;
        this.bookmarkRepository = bookmarkRepository;
        this.categoryRepository = categoryRepository;
        this.eventRepository = eventRepository;
        this.newsRepository = newsRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getPlatformStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userRepository.count());
        stats.put("totalAuthors", userRepository.countByRole(Role.ROLE_AUTHOR));
        stats.put("totalBlogs", blogRepository.count());
        stats.put("totalComments", commentRepository.count());
        stats.put("totalLikes", likeRepository.count());
        stats.put("totalBookmarks", bookmarkRepository.count());
        stats.put("totalCategories", categoryRepository.count());
        stats.put("totalEvents", eventRepository.count());
        stats.put("totalNews", newsRepository.count());
        return stats;
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream().map(this::mapToUserResponse).collect(Collectors.toList());
    }

    @Override
    public UserResponse updateUserRole(Long userId, Role role) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));
        user.setRole(role);
        User updated = userRepository.save(user);
        return mapToUserResponse(updated);
    }

    @Override
    public UserResponse updateUserEnabled(Long userId, boolean enabled) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));
        user.setEnabled(enabled);
        User updated = userRepository.save(user);
        return mapToUserResponse(updated);
    }

    @Override
    public void deleteUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));

        // Remove the user's blogs together with their dependent rows first (comments, likes, bookmarks).
        List<Blog> authoredBlogs = blogRepository.findByAuthorId(userId);
        for (Blog blog : authoredBlogs) {
            deleteBlogInternal(blog.getId());
        }

        commentRepository.deleteByUserId(userId);
        likeRepository.deleteByUserId(userId);
        bookmarkRepository.deleteByUserId(userId);
        userRepository.delete(user);
    }

    @Override
    public void deleteBlog(Long blogId) {
        if (!blogRepository.existsById(blogId)) {
            throw new ResourceNotFoundException("Blog not found with ID: " + blogId);
        }
        deleteBlogInternal(blogId);
    }

    private void deleteBlogInternal(Long blogId) {
        Blog blog = blogRepository.findById(blogId)
                .orElseThrow(() -> new ResourceNotFoundException("Blog not found with ID: " + blogId));
        commentRepository.deleteByBlogId(blogId);
        likeRepository.deleteByBlogId(blogId);
        bookmarkRepository.deleteByBlogId(blogId);
        blogRepository.delete(blog);
    }

    private UserResponse mapToUserResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getFullName(),
                user.getBio(),
                user.getAvatarUrl(),
                user.getRole(),
                user.getEnabled(),
                user.getEmailVerified(),
                user.getCreatedAt()
        );
    }
}
