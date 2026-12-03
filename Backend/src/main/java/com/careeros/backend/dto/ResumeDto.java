package com.careeros.backend.dto;

import com.careeros.backend.model.Resume;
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
public class ResumeDto {
    private String id;
    private String userId;
    private String fileName;
    private String contentType;
    private long fileSize;
    private Instant uploadedAt;
    private Instant updatedAt;
    private String aiAnalysisStatus;
    private String aiIntegrationNote;
    private List<String> extractedSkills;
    private String aiSummary;

    public static ResumeDto from(Resume resume) {
        return ResumeDto.builder()
                .id(resume.getId())
                .userId(resume.getUserId())
                .fileName(resume.getFileName())
                .contentType(resume.getContentType())
                .fileSize(resume.getFileSize())
                .uploadedAt(resume.getUploadedAt())
                .updatedAt(resume.getUpdatedAt())
                .aiAnalysisStatus(resume.getAiAnalysisStatus())
                .aiIntegrationNote(resume.getAiIntegrationNote())
                .extractedSkills(resume.getExtractedSkills())
                .aiSummary(resume.getAiSummary())
                .build();
    }
}
