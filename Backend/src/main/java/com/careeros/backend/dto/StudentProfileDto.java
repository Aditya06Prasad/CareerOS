package com.careeros.backend.dto;

import com.careeros.backend.model.StudentProfile;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentProfileDto {
    private String id;
    private String userId;
    private String fullName;
    private String email;
    private String phone;
    private String location;
    private String bio;
    private String targetRole;
    private String githubUrl;
    private String linkedinUrl;
    private String portfolioUrl;
    private String college;
    private String degree;
    private String branch;
    private String graduationYear;
    private String cgpa;
    private List<StudentProfile.EducationEntry> educations;
    private List<StudentProfile.SkillEntry> technicalSkills;
    private List<String> softSkills;
    private List<StudentProfile.ProjectEntry> projects;
    private List<StudentProfile.CertificationEntry> certifications;
    private List<StudentProfile.ExperienceEntry> experiences;
    private List<String> careerInterests;
    private int profileCompletion;
    private boolean hasResume;
    private Instant updatedAt;

    public static StudentProfileDto from(StudentProfile profile, boolean hasResume) {
        return StudentProfileDto.builder()
                .id(profile.getId())
                .userId(profile.getUserId())
                .fullName(profile.getFullName())
                .email(profile.getEmail())
                .phone(profile.getPhone())
                .location(profile.getLocation())
                .bio(profile.getBio())
                .targetRole(profile.getTargetRole())
                .githubUrl(profile.getGithubUrl())
                .linkedinUrl(profile.getLinkedinUrl())
                .portfolioUrl(profile.getPortfolioUrl())
                .college(profile.getCollege())
                .degree(profile.getDegree())
                .branch(profile.getBranch())
                .graduationYear(profile.getGraduationYear())
                .cgpa(profile.getCgpa())
                .educations(profile.getEducations())
                .technicalSkills(profile.getTechnicalSkills())
                .softSkills(profile.getSoftSkills())
                .projects(profile.getProjects())
                .certifications(profile.getCertifications())
                .experiences(profile.getExperiences())
                .careerInterests(profile.getCareerInterests())
                .profileCompletion(profile.getProfileCompletion())
                .hasResume(hasResume)
                .updatedAt(profile.getUpdatedAt())
                .build();
    }
}
