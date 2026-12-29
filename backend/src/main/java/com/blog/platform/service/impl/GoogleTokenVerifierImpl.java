package com.blog.platform.service.impl;

import com.blog.platform.dto.GoogleUserInfo;
import com.blog.platform.exception.BadRequestException;
import com.blog.platform.exception.UnauthorizedException;
import com.blog.platform.service.GoogleTokenVerifier;
import com.fasterxml.jackson.databind.JsonNode;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import java.util.Locale;

/**
 * Verifies Google ID tokens by calling Google's tokeninfo endpoint over HTTPS.
 * Google validates the token signature, issuer and expiry; this class additionally
 * checks the audience (our client ID) and that the email is verified.
 */
@Service
public class GoogleTokenVerifierImpl implements GoogleTokenVerifier {

    private static final Logger logger = LoggerFactory.getLogger(GoogleTokenVerifierImpl.class);

    static final String GOOGLE_TOKENINFO_BASE_URL = "https://oauth2.googleapis.com";
    private static final String CLIENT_ID_SUFFIX = ".apps.googleusercontent.com";

    private final RestClient restClient;
    private final String clientId;

    public GoogleTokenVerifierImpl(
            RestClient.Builder restClientBuilder,
            @Value("${app.google.client-id:${GOOGLE_CLIENT_ID:}}") String clientId) {
        this.restClient = restClientBuilder.baseUrl(GOOGLE_TOKENINFO_BASE_URL).build();
        this.clientId = clientId == null ? "" : clientId.trim();
    }

    @Override
    public GoogleUserInfo verify(String idToken) {
        if (idToken == null || idToken.isBlank()) {
            throw new BadRequestException("Google ID token / credential is required.");
        }
        if (!isConfigured()) {
            throw new BadRequestException("Google login is not configured on the server. Set GOOGLE_CLIENT_ID.");
        }

        JsonNode claims;
        try {
            claims = restClient.get()
                    .uri("/tokeninfo?id_token={token}", idToken)
                    .retrieve()
                    .body(JsonNode.class);
        } catch (RestClientResponseException ex) {
            logger.warn("Google rejected the ID token (status {}).", ex.getStatusCode().value());
            throw new UnauthorizedException("Invalid or expired Google token. Please try signing in again.");
        } catch (RestClientException ex) {
            logger.error("Unable to verify Google token: {}", ex.getMessage());
            throw new BadRequestException("Unable to verify Google sign-in right now. Please try again.");
        }

        if (claims == null) {
            throw new UnauthorizedException("Invalid Google token.");
        }

        String issuer = text(claims, "iss");
        if (!"accounts.google.com".equals(issuer) && !"https://accounts.google.com".equals(issuer)) {
            throw new UnauthorizedException("Invalid Google token issuer.");
        }

        String audience = text(claims, "aud");
        if (!clientId.equals(audience)) {
            logger.warn("Google token audience mismatch.");
            throw new UnauthorizedException("Google token was not issued for this application.");
        }

        Long expiryEpochSeconds = longValue(claims, "exp");
        if (expiryEpochSeconds == null || expiryEpochSeconds * 1000L < System.currentTimeMillis()) {
            throw new UnauthorizedException("Google token has expired. Please try signing in again.");
        }

        JsonNode emailVerifiedNode = claims.get("email_verified");
        boolean emailVerified = emailVerifiedNode != null
                && ("true".equalsIgnoreCase(emailVerifiedNode.asText()) || emailVerifiedNode.asBoolean(false));
        if (!emailVerified) {
            throw new UnauthorizedException("Google account email is not verified.");
        }

        String email = text(claims, "email");
        if (email == null || email.isBlank()) {
            throw new UnauthorizedException("Google account did not provide an email address.");
        }

        return new GoogleUserInfo(
                email.trim().toLowerCase(Locale.ROOT),
                text(claims, "name"),
                text(claims, "picture"),
                text(claims, "sub")
        );
    }

    private boolean isConfigured() {
        return !clientId.isBlank()
                && !clientId.equalsIgnoreCase("YOUR_GOOGLE_CLIENT_ID")
                && !clientId.equalsIgnoreCase("your_google_client_id")
                && clientId.endsWith(CLIENT_ID_SUFFIX);
    }

    private static String text(JsonNode node, String field) {
        JsonNode value = node.get(field);
        return value == null || value.isNull() ? null : value.asText();
    }

    private static Long longValue(JsonNode node, String field) {
        String raw = text(node, field);
        if (raw == null || raw.isBlank()) {
            return null;
        }
        try {
            return Long.parseLong(raw.trim());
        } catch (NumberFormatException ex) {
            return null;
        }
    }
}
