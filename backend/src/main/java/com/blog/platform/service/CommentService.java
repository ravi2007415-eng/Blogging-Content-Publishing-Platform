package com.blog.platform.service;

import com.blog.platform.dto.CommentRequest;
import com.blog.platform.dto.CommentResponse;
import com.blog.platform.dto.BlogResponse;

import java.util.List;

public interface CommentService {
    List<CommentResponse> getCommentsByBlogId(Long blogId);
    CommentResponse addComment(Long blogId, CommentRequest request, String currentUsername);
    void deleteComment(Long commentId, String currentUsername);
    List<BlogResponse> getCommentedBlogsByUser(String currentUsername);
}
