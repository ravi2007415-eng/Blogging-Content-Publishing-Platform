package com.blog.platform.service;

import com.blog.platform.dto.GoogleUserInfo;

/**
 * Verifies Google Identity Services ID tokens before trusting their claims.
 */
public interface GoogleTokenVerifier {

    /**
     * Validates the token signature/claims and returns the Google account identity.
     *
     * @throws com.blog.platform.exception.UnauthorizedException if the token is invalid, expired or for another app
     * @throws com.blog.platform.exception.BadRequestException   if Google login is not configured on the server
     */
    GoogleUserInfo verify(String idToken);
}
