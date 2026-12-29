package com.blog.platform;

import com.blog.platform.dto.GoogleUserInfo;
import com.blog.platform.exception.BadRequestException;
import com.blog.platform.exception.UnauthorizedException;
import com.blog.platform.service.impl.GoogleTokenVerifierImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import static org.hamcrest.Matchers.startsWith;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withBadRequest;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class GoogleTokenVerifierImplTest {

    private static final String CLIENT_ID = "1234567890-testclient.apps.googleusercontent.com";

    private MockRestServiceServer server;
    private GoogleTokenVerifierImpl verifier;

    @BeforeEach
    void setUp() {
        RestClient.Builder builder = RestClient.builder();
        server = MockRestServiceServer.bindTo(builder).build();
        verifier = new GoogleTokenVerifierImpl(builder, CLIENT_ID);
    }

    private String claimsJson(String iss, String aud, String emailVerified, long exp) {
        return "{"
                + "\"iss\":\"" + iss + "\","
                + "\"aud\":\"" + aud + "\","
                + "\"sub\":\"109876543210\","
                + "\"email\":\"User.Name@Gmail.com\","
                + "\"email_verified\":\"" + emailVerified + "\","
                + "\"name\":\"Test User\","
                + "\"picture\":\"https://example.com/avatar.png\","
                + "\"exp\":\"" + exp + "\""
                + "}";
    }

    @Test
    void verifyReturnsClaimsForValidGoogleToken() {
        long futureExpiry = System.currentTimeMillis() / 1000L + 3600;
        server.expect(requestTo(startsWith("https://oauth2.googleapis.com/tokeninfo?id_token=valid-token")))
                .andExpect(method(HttpMethod.GET))
                .andRespond(withSuccess(
                        claimsJson("https://accounts.google.com", CLIENT_ID, "true", futureExpiry),
                        MediaType.APPLICATION_JSON));

        GoogleUserInfo info = verifier.verify("valid-token");

        assertEquals("user.name@gmail.com", info.email());
        assertEquals("Test User", info.name());
        assertEquals("https://example.com/avatar.png", info.picture());
        assertEquals("109876543210", info.subject());
        server.verify();
    }

    @Test
    void verifyRejectsTokenForAnotherAudience() {
        long futureExpiry = System.currentTimeMillis() / 1000L + 3600;
        server.expect(requestTo(startsWith("https://oauth2.googleapis.com/tokeninfo?id_token=other-app-token")))
                .andRespond(withSuccess(
                        claimsJson("accounts.google.com", "some-other-app.apps.googleusercontent.com", "true", futureExpiry),
                        MediaType.APPLICATION_JSON));

        assertThrows(UnauthorizedException.class, () -> verifier.verify("other-app-token"));
        server.verify();
    }

    @Test
    void verifyRejectsExpiredToken() {
        long pastExpiry = System.currentTimeMillis() / 1000L - 60;
        server.expect(requestTo(startsWith("https://oauth2.googleapis.com/tokeninfo?id_token=expired-token")))
                .andRespond(withSuccess(
                        claimsJson("accounts.google.com", CLIENT_ID, "true", pastExpiry),
                        MediaType.APPLICATION_JSON));

        assertThrows(UnauthorizedException.class, () -> verifier.verify("expired-token"));
    }

    @Test
    void verifyRejectsUnverifiedEmail() {
        long futureExpiry = System.currentTimeMillis() / 1000L + 3600;
        server.expect(requestTo(startsWith("https://oauth2.googleapis.com/tokeninfo?id_token=unverified-token")))
                .andRespond(withSuccess(
                        claimsJson("accounts.google.com", CLIENT_ID, "false", futureExpiry),
                        MediaType.APPLICATION_JSON));

        assertThrows(UnauthorizedException.class, () -> verifier.verify("unverified-token"));
    }

    @Test
    void verifyRejectsTokenGoogleDoesNotRecognise() {
        server.expect(requestTo(startsWith("https://oauth2.googleapis.com/tokeninfo?id_token=bogus-token")))
                .andRespond(withBadRequest().body("{\"error\":\"invalid_token\"}").contentType(MediaType.APPLICATION_JSON));

        assertThrows(UnauthorizedException.class, () -> verifier.verify("bogus-token"));
    }

    @Test
    void verifyFailsClearlyWhenClientIdIsNotConfigured() {
        GoogleTokenVerifierImpl unconfigured = new GoogleTokenVerifierImpl(RestClient.builder(), "YOUR_GOOGLE_CLIENT_ID");

        BadRequestException ex = assertThrows(BadRequestException.class, () -> unconfigured.verify("any-token"));
        assertEquals("Google login is not configured on the server. Set GOOGLE_CLIENT_ID.", ex.getMessage());
    }
}
