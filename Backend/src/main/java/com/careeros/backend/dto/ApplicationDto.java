package com.careeros.backend.dto;

import com.careeros.backend.model.Application;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApplicationDto {
    private String id;
    private String jobId;
    private String studentId;
    private String recruiterId;
    private String jobTitle;
    private String companyName;
    private String studentName;
    private String studentEmail;
    private String resumeId;
    private String resumeFileName;
    private String coverNote;
    private String status;
    private String statusLabel;
    private String recruiterNotes;
    private String interviewDate;
    private Instant appliedAt;
    private Instant updatedAt;

    public static ApplicationDto from(Application app) {
        return ApplicationDto.builder()
                .id(app.getId())
                .jobId(app.getJobId())
                .studentId(app.getStudentId())
                .recruiterId(app.getRecruiterId())
                .jobTitle(app.getJobTitle())
                .companyName(app.getCompanyName())
                .studentName(app.getStudentName())
                .studentEmail(app.getStudentEmail())
                .resumeId(app.getResumeId())
                .resumeFileName(app.getResumeFileName())
                .coverNote(app.getCoverNote())
                .status(app.getStatus() != null ? app.getStatus().name() : "APPLIED")
                .statusLabel(app.getStatus() != null ? app.getStatus().getDisplayLabel() : "Applied")
                .recruiterNotes(app.getRecruiterNotes())
                .interviewDate(app.getInterviewDate())
                .appliedAt(app.getAppliedAt())
                .updatedAt(app.getUpdatedAt())
                .build();
    }
}
