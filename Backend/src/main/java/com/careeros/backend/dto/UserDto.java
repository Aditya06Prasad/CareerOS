package com.careeros.backend.dto;

import com.careeros.backend.model.User;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

/**
 * Public user representation returned to the frontend. Never exposes passwordHash.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserDto {
    private String id;
    private String fullName;
    private String name;
    private String email;
    private String role; // lowercase for frontend route compatibility: student | recruiter | admin
    private String status;
    private String avatarInitials;
    private String subtitle;
    private String organization;
    private Instant createdAt;
    private Instant lastLoginAt;

    public static UserDto from(User user) {
        return UserDto.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .name(user.getFullName())
                .email(user.getEmail())
                .role(user.getRole().name().toLowerCase())
                .status(user.getStatus().name())
                .avatarInitials(user.getAvatarInitials())
                .subtitle(user.getSubtitle())
                .organization(user.getOrganization())
                .createdAt(user.getCreatedAt())
                .lastLoginAt(user.getLastLoginAt())
                .build();
    }
}
