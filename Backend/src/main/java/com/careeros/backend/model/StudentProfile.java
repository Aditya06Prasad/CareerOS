package com.careeros.backend.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/**
 * Detailed student career profile stored in the MongoDB {@code student_profiles} collection.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "student_profiles")
public class StudentProfile {

    @Id
    private String id;

    @Indexed(unique = true)
    private String userId;

    // Personal Information
    private String fullName;
    private String email;
    private String phone;
    private String location;
    private String bio;
    private String targetRole;
    private String githubUrl;
    private String linkedinUrl;
    private String portfolioUrl;

    // Primary Education Summary
    private String college;
    private String degree;
    private String branch;
    private String graduationYear;
    private String cgpa;

    @Builder.Default
    private List<EducationEntry> educations = new ArrayList<>();

    // Skills
    @Builder.Default
    private List<SkillEntry> technicalSkills = new ArrayList<>();

    @Builder.Default
    private List<String> softSkills = new ArrayList<>();

    // Projects, Certifications, Experience
    @Builder.Default
    private List<ProjectEntry> projects = new ArrayList<>();

    @Builder.Default
    private List<CertificationEntry> certifications = new ArrayList<>();

    @Builder.Default
    private List<ExperienceEntry> experiences = new ArrayList<>();

    @Builder.Default
    private List<String> careerInterests = new ArrayList<>();

    private int profileCompletion;

    private Instant createdAt;
    private Instant updatedAt;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class EducationEntry {
        private String id;
        private String institution;
        private String degree;
        private String field;
        private String startYear;
        private String endYear;
        private String grade;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SkillEntry {
        private String name;
        private int level;
        private String category;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProjectEntry {
        private String id;
        private String title;
        @Builder.Default
        private List<String> stack = new ArrayList<>();
        private String summary;
        private String link;
        private String year;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CertificationEntry {
        private String id;
        private String name;
        private String issuer;
        private String date;
        private String credentialId;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ExperienceEntry {
        private String id;
        private String role;
        private String company;
        private String duration;
        private String location;
        private String description;
    }
}
