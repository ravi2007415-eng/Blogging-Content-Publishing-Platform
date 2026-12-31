package com.blog.platform.service;

import com.blog.platform.dto.BlogResponse;
import java.util.List;

public interface LikeService {
    boolean toggleLike(Long blogId, String currentUsername);
    Long getLikeCount(Long blogId);
    boolean isLikedByUser(Long blogId, String currentUsername);
    List<BlogResponse> getLikedBlogsByUser(String currentUsername);
}
