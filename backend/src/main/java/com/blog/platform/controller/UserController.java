package com.blog.platform.controller;

import com.blog.platform.dto.AvatarFile;
import com.blog.platform.dto.UserResponse;
import com.blog.platform.service.UserService;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.Duration;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserResponse> getUserById(@PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(hidePrivateFields(userService.getUserById(id), authentication));
    }

    @GetMapping("/username/{username}")
    public ResponseEntity<UserResponse> getUserByUsername(@PathVariable String username, Authentication authentication) {
        return ResponseEntity.ok(hidePrivateFields(userService.getUserByUsername(username), authentication));
    }

    private UserResponse hidePrivateFields(UserResponse response, Authentication authentication) {
        if (authentication == null || !response.getUsername().equals(authentication.getName())) {
            response.setEmail(null);
        }
        return response;
    }

    @GetMapping("/{id}/avatar")
    public ResponseEntity<byte[]> getUserAvatar(@PathVariable Long id) {
        AvatarFile avatar = userService.getUserAvatar(id);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(avatar.contentType()))
                .cacheControl(CacheControl.maxAge(Duration.ofDays(7)).cachePublic())
                .body(avatar.data());
    }

    @PutMapping("/profile")
    public ResponseEntity<UserResponse> updateProfile(@RequestBody Map<String, String> payload, Authentication authentication) {
        String fullName = payload.get("fullName");
        String bio = payload.get("bio");
        String avatarUrl = payload.get("avatarUrl");
        return ResponseEntity.ok(userService.updateUserProfile(authentication.getName(), fullName, bio, avatarUrl));
    }

    @PostMapping(value = "/profile/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<UserResponse> uploadProfileAvatar(
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {
        return ResponseEntity.ok(userService.updateUserAvatar(authentication.getName(), file));
    }

    @DeleteMapping("/profile/avatar")
    public ResponseEntity<UserResponse> removeProfileAvatar(Authentication authentication) {
        return ResponseEntity.ok(userService.removeUserAvatar(authentication.getName()));
    }
}
