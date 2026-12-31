package com.blog.platform.service.impl;

import com.blog.platform.dto.AvatarFile;
import com.blog.platform.dto.UserResponse;
import com.blog.platform.exception.BadRequestException;
import com.blog.platform.exception.ResourceNotFoundException;
import com.blog.platform.model.entity.User;
import com.blog.platform.model.entity.UserAvatar;
import com.blog.platform.model.enums.Role;
import com.blog.platform.repository.UserAvatarRepository;
import com.blog.platform.repository.UserRepository;
import com.blog.platform.service.UserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserServiceImpl implements UserService {

    private static final long MAX_AVATAR_BYTES = 2L * 1024 * 1024;

    private final UserRepository userRepository;
    private final UserAvatarRepository userAvatarRepository;

    public UserServiceImpl(UserRepository userRepository, UserAvatarRepository userAvatarRepository) {
        this.userRepository = userRepository;
        this.userAvatarRepository = userAvatarRepository;
    }

    @Override
    public UserResponse getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + id));
        return mapToUserResponse(user);
    }

    @Override
    public UserResponse getUserByUsername(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));
        return mapToUserResponse(user);
    }

    @Override
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream().map(this::mapToUserResponse).collect(Collectors.toList());
    }

    @Override
    public UserResponse updateUserProfile(String username, String fullName, String bio, String avatarUrl) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));

        if (fullName != null && !fullName.isBlank()) user.setFullName(fullName.trim());
        if (bio != null) user.setBio(bio.trim());
        if (avatarUrl != null && !avatarUrl.isBlank()) user.setAvatarUrl(avatarUrl.trim());

        User updated = userRepository.save(user);
        return mapToUserResponse(updated);
    }

    @Override
    @Transactional
    public UserResponse updateUserAvatar(String username, MultipartFile file) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));

        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please choose a photo to upload.");
        }
        if (file.getSize() > MAX_AVATAR_BYTES) {
            throw new BadRequestException("Profile photo must be 2 MB or smaller.");
        }

        byte[] data;
        try {
            data = file.getBytes();
        } catch (IOException ex) {
            throw new BadRequestException("Could not read the uploaded photo. Please try again.");
        }

        String contentType = detectImageContentType(data);
        if (contentType == null) {
            throw new BadRequestException("Please upload a JPG, PNG or WEBP photo.");
        }

        UserAvatar avatar = userAvatarRepository.findById(user.getId())
                .orElseGet(() -> new UserAvatar(user.getId(), data, contentType));
        avatar.setImageData(data);
        avatar.setContentType(contentType);
        avatar.setUpdatedAt(LocalDateTime.now());
        userAvatarRepository.save(avatar);

        user.setAvatarUrl("/api/v1/users/" + user.getId() + "/avatar?v=" + System.currentTimeMillis());
        User updated = userRepository.save(user);
        return mapToUserResponse(updated);
    }

    @Override
    @Transactional
    public UserResponse removeUserAvatar(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));

        if (userAvatarRepository.existsById(user.getId())) {
            userAvatarRepository.deleteById(user.getId());
        }
        user.setAvatarUrl(null);
        User updated = userRepository.save(user);
        return mapToUserResponse(updated);
    }

    @Override
    @Transactional(readOnly = true)
    public AvatarFile getUserAvatar(Long userId) {
        UserAvatar avatar = userAvatarRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile photo not found for user: " + userId));
        return new AvatarFile(avatar.getImageData(), avatar.getContentType());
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
    public void deleteUser(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new ResourceNotFoundException("User not found with ID: " + userId);
        }
        if (userAvatarRepository.existsById(userId)) {
            userAvatarRepository.deleteById(userId);
        }
        userRepository.deleteById(userId);
    }

    private String detectImageContentType(byte[] data) {
        if (data == null || data.length < 12) return null;

        // JPEG: FF D8 FF
        if ((data[0] & 0xFF) == 0xFF && (data[1] & 0xFF) == 0xD8 && (data[2] & 0xFF) == 0xFF) {
            return "image/jpeg";
        }

        // PNG: 89 50 4E 47 0D 0A 1A 0A
        if ((data[0] & 0xFF) == 0x89 && data[1] == 0x50 && data[2] == 0x4E && data[3] == 0x47
                && data[4] == 0x0D && data[5] == 0x0A && data[6] == 0x1A && data[7] == 0x0A) {
            return "image/png";
        }

        // WEBP: RIFF....WEBP
        if (data[0] == 'R' && data[1] == 'I' && data[2] == 'F' && data[3] == 'F'
                && data[8] == 'W' && data[9] == 'E' && data[10] == 'B' && data[11] == 'P') {
            return "image/webp";
        }

        return null;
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
                user.getCreatedAt()
        );
    }
}
