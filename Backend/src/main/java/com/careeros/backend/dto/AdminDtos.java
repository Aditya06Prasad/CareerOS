package com.careeros.backend.dto;

import com.careeros.backend.model.RecruiterProfile;
import com.careeros.backend.model.SecurityEvent;
import com.careeros.backend.model.User;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;
import java.util.Map;

public final class AdminDtos {

    private AdminDtos() {
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DashboardDto {
        private long totalStudents;
        private long totalRecruiters;
        private long totalAdmins;
        private long totalJobs;
        private long activeApprovedJobs;
        private long pendingJobsCount;
        private long pendingRecruitersCount;
        private long totalApplications;
        private Map<String, Long> roleDistribution;
        private Map<String, Long> applicationStatusDistribution;
        private List<SecurityEventDto> recentSecurityEvents;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AdminUserDto {
        private String id;
        private String fullName;
        private String email;
        private String role;
        private String status;
        private String organization;
        private String subtitle;
        private String avatarInitials;
        private Instant createdAt;
        private Instant lastLoginAt;

        public static AdminUserDto from(User user) {
            return AdminUserDto.builder()
                    .id(user.getId())
                    .fullName(user.getFullName())
                    .email(user.getEmail())
                    .role(user.getRole() != null ? user.getRole().name() : "STUDENT")
                    .status(user.getStatus() != null ? user.getStatus().name() : "ACTIVE")
                    .organization(user.getOrganization())
                    .subtitle(user.getSubtitle())
                    .avatarInitials(user.getAvatarInitials())
                    .createdAt(user.getCreatedAt())
                    .lastLoginAt(user.getLastLoginAt())
                    .build();
        }
    }

    @Data
    public static class UpdateUserStatusRequest {
        @NotBlank(message = "Account status is required.")
        private String status; // ACTIVE, INACTIVE, SUSPENDED
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecruiterVerificationDto {
        private String id;
        private String userId;
        private String companyName;
        private String industry;
        private String website;
        private String headquarters;
        private String companySize;
        private String registrationNumber;
        private String contactName;
        private String contactTitle;
        private String contactEmail;
        private String contactPhone;
        private String verificationStatus;
        private String verificationRemarks;
        private String accountStatus;
        private long jobsCount;
        private Instant verifiedAt;
        private Instant createdAt;

        public static RecruiterVerificationDto from(RecruiterProfile profile, String accountStatus, long jobsCount) {
            return RecruiterVerificationDto.builder()
                    .id(profile.getId())
                    .userId(profile.getUserId())
                    .companyName(profile.getCompanyName())
                    .industry(profile.getIndustry())
                    .website(profile.getWebsite())
                    .headquarters(profile.getHeadquarters())
                    .companySize(profile.getCompanySize())
                    .registrationNumber(profile.getRegistrationNumber())
                    .contactName(profile.getContactName())
                    .contactTitle(profile.getContactTitle())
                    .contactEmail(profile.getContactEmail())
                    .contactPhone(profile.getContactPhone())
                    .verificationStatus(
                            profile.getVerificationStatus() != null
                                    ? profile.getVerificationStatus().name()
                                    : "PENDING"
                    )
                    .verificationRemarks(profile.getVerificationRemarks())
                    .accountStatus(accountStatus)
                    .jobsCount(jobsCount)
                    .verifiedAt(profile.getVerifiedAt())
                    .createdAt(profile.getCreatedAt())
                    .build();
        }
    }

    @Data
    public static class UpdateRecruiterVerificationRequest {
        @NotBlank(message = "Verification status is required.")
        private String status; // APPROVED, REJECTED, PENDING

        private String remarks;
    }

    @Data
    public static class UpdateJobApprovalRequest {
        @NotBlank(message = "Approval status is required.")
        private String approvalStatus; // APPROVED, REJECTED, PENDING

        private String moderationReason;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SecurityEventDto {
        private String id;
        private String eventType;
        private String severity;
        private String actorEmail;
        private String ipAddress;
        private String description;
        private String status;
        private Instant createdAt;

        public static SecurityEventDto from(SecurityEvent event) {
            return SecurityEventDto.builder()
                    .id(event.getId())
                    .eventType(event.getEventType())
                    .severity(event.getSeverity())
                    .actorEmail(event.getActorEmail())
                    .ipAddress(event.getIpAddress())
                    .description(event.getDescription())
                    .status(event.getStatus())
                    .createdAt(event.getCreatedAt())
                    .build();
        }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MonthlyTrendPoint {
        private String month;
        private long users;
        private long jobs;
        private long applications;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AnalyticsDto {
        private long totalUsers;
        private long activeUsers;
        private long inactiveUsers;
        private long totalStudents;
        private long totalRecruiters;
        private long totalAdmins;
        private long totalJobs;
        private long approvedJobs;
        private long pendingJobs;
        private long rejectedJobs;
        private long totalApplications;
        private Map<String, Long> roleDistribution;
        private Map<String, Long> jobApprovalDistribution;
        private Map<String, Long> applicationStageDistribution;
        private List<MonthlyTrendPoint> monthlyActivity;
    }
}
