package com.careeros.backend.dto;

import com.careeros.backend.model.Job;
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
public class JobDto {
    private String id;
    private String recruiterId;
    private String companyName;
    private String companyInitials;
    private String title;
    private String description;
    private String requirements;
    private List<String> skills;
    private String location;
    private String workMode;
    private String jobType;
    private String experienceLevel;
    private Double salaryMin;
    private Double salaryMax;
    private String salaryUnit;
    private Integer openings;
    private String deadline;
    private String status;
    private String approvalStatus;
    private String moderationReason;
    private int applicantsCount;
    private boolean alreadyApplied;
    private Instant createdAt;
    private Instant updatedAt;

    public static JobDto from(Job job, boolean alreadyApplied) {
        return JobDto.builder()
                .id(job.getId())
                .recruiterId(job.getRecruiterId())
                .companyName(job.getCompanyName())
                .companyInitials(job.getCompanyInitials())
                .title(job.getTitle())
                .description(job.getDescription())
                .requirements(job.getRequirements())
                .skills(job.getSkills())
                .location(job.getLocation())
                .workMode(job.getWorkMode())
                .jobType(job.getJobType())
                .experienceLevel(job.getExperienceLevel())
                .salaryMin(job.getSalaryMin())
                .salaryMax(job.getSalaryMax())
                .salaryUnit(job.getSalaryUnit())
                .openings(job.getOpenings())
                .deadline(job.getDeadline())
                .status(job.getStatus() != null ? job.getStatus().name() : "ACTIVE")
                .approvalStatus(job.getApprovalStatus() != null ? job.getApprovalStatus().name() : "APPROVED")
                .moderationReason(job.getModerationReason())
                .applicantsCount(job.getApplicantsCount())
                .alreadyApplied(alreadyApplied)
                .createdAt(job.getCreatedAt())
                .updatedAt(job.getUpdatedAt())
                .build();
    }
}
