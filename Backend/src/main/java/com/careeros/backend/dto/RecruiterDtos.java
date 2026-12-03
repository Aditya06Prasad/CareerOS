package com.careeros.backend.dto;

import com.careeros.backend.model.RecruiterProfile;
import com.careeros.backend.model.StudentProfile;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;
import java.util.Map;

public final class RecruiterDtos {

    private RecruiterDtos() {
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProfileDto {
        private String id;
        private String userId;
        private String companyName;
        private String description;
        private String website;
        private String industry;
        private String headquarters;
        private String companySize;
        private String foundedYear;
        private String contactName;
        private String contactTitle;
        private String contactEmail;
        private String contactPhone;
        private String registrationNumber;
        private List<String> hiringFocus;
        private String verificationStatus;
        private String verificationRemarks;
        private Instant verifiedAt;
        private Instant updatedAt;

        public static ProfileDto from(RecruiterProfile profile) {
            return ProfileDto.builder()
                    .id(profile.getId())
                    .userId(profile.getUserId())
                    .companyName(profile.getCompanyName())
                    .description(profile.getDescription())
                    .website(profile.getWebsite())
                    .industry(profile.getIndustry())
                    .headquarters(profile.getHeadquarters())
                    .companySize(profile.getCompanySize())
                    .foundedYear(profile.getFoundedYear())
                    .contactName(profile.getContactName())
                    .contactTitle(profile.getContactTitle())
                    .contactEmail(profile.getContactEmail())
                    .contactPhone(profile.getContactPhone())
                    .registrationNumber(profile.getRegistrationNumber())
                    .hiringFocus(profile.getHiringFocus())
                    .verificationStatus(
                            profile.getVerificationStatus() != null
                                    ? profile.getVerificationStatus().name()
                                    : "PENDING"
                    )
                    .verificationRemarks(profile.getVerificationRemarks())
                    .verifiedAt(profile.getVerifiedAt())
                    .updatedAt(profile.getUpdatedAt())
                    .build();
        }
    }

    @Data
    public static class ProfileRequest {
        @NotBlank(message = "Company name is required.")
        @Size(min = 2, max = 150, message = "Company name must be between 2 and 150 characters.")
        private String companyName;

        private String description;
        private String website;

        @NotBlank(message = "Industry is required.")
        private String industry;

        private String headquarters;
        private String companySize;
        private String foundedYear;

        @NotBlank(message = "Contact name is required.")
        private String contactName;

        private String contactTitle;
        private String contactEmail;
        private String contactPhone;
        private String registrationNumber;
        private List<String> hiringFocus;
    }

    @Data
    public static class JobRequest {
        @NotBlank(message = "Job title is required.")
        @Size(min = 3, max = 140, message = "Job title must be between 3 and 140 characters.")
        private String title;

        @NotBlank(message = "Job description is required.")
        private String description;

        private String requirements;
        private List<String> skills;

        @NotBlank(message = "Location is required.")
        private String location;

        private String workMode;
        private String jobType;
        private String experienceLevel;
        private Double salaryMin;
        private Double salaryMax;
        private String salaryUnit;

        @Min(value = 1, message = "Openings must be at least 1.")
        private Integer openings;

        private String deadline;
        private String status; // ACTIVE, CLOSED, DRAFT
    }

    @Data
    public static class UpdateApplicationStatusRequest {
        @NotBlank(message = "Application status is required.")
        private String status; // APPLIED, UNDER_REVIEW, SHORTLISTED, INTERVIEW, REJECTED

        private String recruiterNotes;
        private String interviewDate;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DashboardDto {
        private long activeJobsCount;
        private long totalJobsCount;
        private long totalApplications;
        private long shortlistedCount;
        private long upcomingInterviewsCount;
        private String verificationStatus;
        private String companyName;
        private Map<String, Long> statusBreakdown;
        private List<ApplicationDto> recentApplications;
        private List<ApplicationDto> upcomingInterviews;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CandidateDto {
        private String studentId;
        private String fullName;
        private String email;
        private String phone;
        private String location;
        private String college;
        private String degree;
        private String branch;
        private String graduationYear;
        private String cgpa;
        private String targetRole;
        private String bio;
        private String githubUrl;
        private String linkedinUrl;
        private String portfolioUrl;
        private List<StudentProfile.SkillEntry> technicalSkills;
        private List<String> softSkills;
        private List<StudentProfile.ProjectEntry> projects;
        private List<StudentProfile.CertificationEntry> certifications;
        private List<StudentProfile.ExperienceEntry> experiences;
        private boolean hasResume;
        private String resumeFileName;
        private int applicationsCount;
        private List<String> appliedJobTitles;
        private List<String> applicationStatuses;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class JobStatItem {
        private String jobId;
        private String jobTitle;
        private String status;
        private String approvalStatus;
        private long totalApplications;
        private long shortlistedCount;
        private long interviewCount;
        private long rejectedCount;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AnalyticsDto {
        private long totalJobs;
        private long activeJobs;
        private long totalApplications;
        private long shortlistedCount;
        private long interviewCount;
        private long rejectedCount;
        private Map<String, Long> statusDistribution;
        private List<JobStatItem> jobStats;
    }
}
