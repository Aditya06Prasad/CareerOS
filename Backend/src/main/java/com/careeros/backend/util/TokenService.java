package com.careeros.backend.util;

import com.careeros.backend.model.User;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.Optional;

/**
 * Lightweight HMAC-SHA256 bearer token provider.
 * Integration point for the Cybersecurity module: can be replaced or extended
 * with full JJWT / OAuth2 token validation while keeping the same TokenPayload contract.
 */
@Component
public class TokenService {

    private static final String HMAC_ALG = "HmacSHA256";

    private final byte[] secretBytes;
    private final long expirationMs;

    public TokenService(
            @Value("${careeros.security.token-secret:CareerOS-Dev-Secret-Key-Change-In-Production-2026}") String secret,
            @Value("${careeros.security.token-expiration-ms:86400000}") long expirationMs
    ) {
        this.secretBytes = secret.getBytes(StandardCharsets.UTF_8);
        this.expirationMs = expirationMs;
    }

    public String generateToken(User user) {
        long expiresAt = Instant.now().toEpochMilli() + expirationMs;
        String payload = user.getId() + "|" + user.getRole().name() + "|" + expiresAt;
        String encodedPayload = Base64.getUrlEncoder().withoutPadding()
                .encodeToString(payload.getBytes(StandardCharsets.UTF_8));
        String signature = sign(encodedPayload);
        return encodedPayload + "." + signature;
    }

    public Optional<TokenClaims> verifyToken(String token) {
        if (token == null || token.isBlank()) {
            return Optional.empty();
        }
        String[] parts = token.split("\\.");
        if (parts.length != 2) {
            return Optional.empty();
        }
        String encodedPayload = parts[0];
        String providedSig = parts[1];
        String expectedSig = sign(encodedPayload);
        if (!MessageDigest.isEqual(
                providedSig.getBytes(StandardCharsets.UTF_8),
                expectedSig.getBytes(StandardCharsets.UTF_8)
        )) {
            return Optional.empty();
        }
        try {
            String decoded = new String(Base64.getUrlDecoder().decode(encodedPayload), StandardCharsets.UTF_8);
            String[] fields = decoded.split("\\|");
            if (fields.length != 3) {
                return Optional.empty();
            }
            String userId = fields[0];
            String role = fields[1];
            long expiresAt = Long.parseLong(fields[2]);
            if (Instant.now().toEpochMilli() > expiresAt) {
                return Optional.empty();
            }
            return Optional.of(new TokenClaims(userId, role, expiresAt));
        } catch (Exception ex) {
            return Optional.empty();
        }
    }

    private String sign(String data) {
        try {
            Mac mac = Mac.getInstance(HMAC_ALG);
            mac.init(new SecretKeySpec(secretBytes, HMAC_ALG));
            byte[] raw = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(raw);
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to compute token signature", ex);
        }
    }

    public record TokenClaims(String userId, String role, long expiresAt) {
    }
}
