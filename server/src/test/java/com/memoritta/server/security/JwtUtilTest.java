package com.memoritta.server.security;

import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.security.WeakKeyException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

import static org.junit.jupiter.api.Assertions.*;

class JwtUtilTest {
    private static final String TEST_SECRET = "test-only-jwt-secret-with-at-least-32-bytes";

    private JwtUtil jwtUtil;
    private SecretKey secretKey;

    @BeforeEach
    void setUp() {
        secretKey = Keys.hmacShaKeyFor(TEST_SECRET.getBytes(StandardCharsets.UTF_8));
        jwtUtil = new JwtUtil(secretKey);
    }

    @Test
    void testGenerateAndExtractUsername() {
        String username = "testUser";
        String token = jwtUtil.generateToken(username);
        assertEquals(username, jwtUtil.extractUsername(token));
    }

    @Test
    void testValidateTokenSuccess() {
        String token = jwtUtil.generateToken("validUser");
        assertTrue(jwtUtil.validateToken(token, "validUser"));
    }

    @Test
    void testValidateTokenWithWrongUsername() {
        String token = jwtUtil.generateToken("userA");
        assertFalse(jwtUtil.validateToken(token, "userB"));
    }

    @Test
    void testValidateRejectsMalformedToken() {
        assertFalse(jwtUtil.validateToken("not-a-jwt", "user"));
    }

    @Test
    void testIsTokenExpired_falseForNewToken() {
        String token = jwtUtil.generateToken("newUser");
        assertFalse(!jwtUtil.validateToken(token, jwtUtil.extractUsername(token)));
    }

    @Test
    void testTokenExpiration_manuallyExpired() {
        String expiredToken = Jwts.builder()
                .subject("expiredUser")
                .issuedAt(new Date(System.currentTimeMillis() - 2000))
                .expiration(new Date(System.currentTimeMillis() - 1000))
                .signWith(secretKey, Jwts.SIG.HS256)
                .compact();
        assertThrows(ExpiredJwtException.class, () -> jwtUtil.extractUsername(expiredToken));
        assertFalse(jwtUtil.validateToken(expiredToken, "expiredUser"));
    }

    @Test
    void rejectsAShortSecret() {
        assertThrows(WeakKeyException.class, () -> new JwtUtil("too-short"));
    }
}
