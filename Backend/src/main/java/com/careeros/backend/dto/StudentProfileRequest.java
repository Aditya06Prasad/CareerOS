package com.careeros.backend.dto;

import com.careeros.backend.model.StudentProfile;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.List;

@Data
public class StudentProfileRequest {

    @NotBlank(message = "Full name is required.")
    @Size(min = 2, max = 100, message = "Full name must be between 2 and 100 characters.")
    private String fullName;

    private String phone;
    private String location;
    private String bio;
    private String targetRole;
    private String githubUrl;
    private String linkedinUrl;
    private String portfolioUrl;

    @NotBlank(message = "College / University is required.")
    private String college;

    @NotBlank(message = "Degree is required.")
    private String degree;

    @NotBlank(message = "Branch is required.")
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
}
