package com.blog.platform.service;

import com.blog.platform.dto.AvatarFile;
import com.blog.platform.dto.UserResponse;
import com.blog.platform.model.enums.Role;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface UserService {
    UserResponse getUserById(Long id);
    UserResponse getUserByUsername(String username);
    List<UserResponse> getAllUsers();
    UserResponse updateUserProfile(String username, String fullName, String bio, String avatarUrl);
    UserResponse updateUserAvatar(String username, MultipartFile file);
    UserResponse removeUserAvatar(String username);
    AvatarFile getUserAvatar(Long userId);
    UserResponse updateUserRole(Long userId, Role role);
    void deleteUser(Long userId);
}
