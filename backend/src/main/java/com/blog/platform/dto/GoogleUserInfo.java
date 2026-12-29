package com.blog.platform.dto;

/**
 * Verified identity claims extracted from a Google ID token.
 */
public record GoogleUserInfo(String email, String name, String picture, String subject) {
}
